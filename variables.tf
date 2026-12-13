variable "account_id" {
  description = "Cloudflare account owning the gobbi.info zone (TF_VAR_account_id)."
  type        = string
  nullable    = false
  sensitive   = true

  validation {
    condition     = can(regex("^[0-9a-fA-F]{32}$", var.account_id))
    error_message = "TF_VAR_account_id must be a 32-character hexadecimal Cloudflare account ID."
  }
}
