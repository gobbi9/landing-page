locals {
  zone_name  = "gobbi.info"
  hostnames  = [local.zone_name, "cv.${local.zone_name}"]
  site_hosts = "http.host in {${join(" ", formatlist("%q", local.hostnames))}}"

  german_pages = <<-RULE
    (${local.site_hosts}
     and http.request.uri.path in {"/" "/cv/" "/stack/"}
     and http.request.uri.args["lang"][0] eq "de")
  RULE
}

data "cloudflare_zone" "site" {
  filter = {
    name    = local.zone_name
    account = { id = var.account_id }
    match   = "all"
    status  = "active"
  }

  lifecycle {
    postcondition {
      condition     = self.name == local.zone_name && self.account.id == var.account_id && self.status == "active" && !self.paused
      error_message = "Expected the active, unpaused gobbi.info zone in the selected account."
    }
  }
}

# Wrangler owns all versions, deployments and static assets, including the first release.
resource "cloudflare_worker" "site" {
  account_id = var.account_id
  name       = "gobbi-landing-page"
  subdomain = {
    enabled          = false
    previews_enabled = false
  }

  lifecycle {
    prevent_destroy = true
  }
}

# Each ruleset owns a whole phase entry point. Preflight rejects unrelated rules.
# Single Redirects run before the German URL rewrite, keeping /de internal.
resource "cloudflare_ruleset" "https" {
  zone_id = data.cloudflare_zone.site.id
  name    = "${cloudflare_worker.site.name} HTTPS redirects"
  kind    = "zone"
  phase   = "http_request_dynamic_redirect"

  rules = [{
    ref         = "gobbi_landing_page_https"
    description = "Upgrade HTTP requests on the portfolio hosts to HTTPS"
    enabled     = true
    expression  = "(not ssl and ${local.site_hosts})"
    action      = "redirect"
    action_parameters = {
      from_value = {
        status_code           = 301
        preserve_query_string = true
        target_url = {
          expression = "concat(\"https://\", http.host, http.request.uri.path)"
        }
      }
    }
  }]

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_ruleset" "language" {
  zone_id = data.cloudflare_zone.site.id
  name    = "${cloudflare_worker.site.name} URL rewrites"
  kind    = "zone"
  phase   = "http_request_transform"

  rules = [{
    ref         = "gobbi_landing_page_lang_de"
    description = "Serve German HTML when the first lang argument is de"
    enabled     = true
    expression  = trimspace(local.german_pages)
    action      = "rewrite"
    action_parameters = {
      uri = {
        path = {
          expression = "concat(\"/de\", http.request.uri.path)"
        }
      }
    }
  }]

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_workers_custom_domain" "site" {
  for_each = toset(local.hostnames)

  account_id       = var.account_id
  zone_id          = data.cloudflare_zone.site.id
  hostname         = each.key
  service          = cloudflare_worker.site.name
  enabled          = true
  previews_enabled = false

  # Both rules must exist before a new hostname is exposed.
  depends_on = [cloudflare_ruleset.https, cloudflare_ruleset.language]

  lifecycle {
    prevent_destroy = true
  }
}
