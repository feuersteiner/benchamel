variable "name" { type = string }
variable "region" { type = string }
variable "capacity" { type = number }

resource "harboredge_cache_pool" "this" {
  name       = var.name
  region     = var.region
  node_count = var.capacity
  disk_gb    = 960
}

output "anycast_address" {
  value = harboredge_cache_pool.this.anycast_address
}
