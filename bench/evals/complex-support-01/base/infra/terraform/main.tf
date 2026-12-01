terraform {
  required_version = ">= 1.6"
  backend "s3" {
    bucket = "harboredge-terraform-state"
    key    = "edge/terraform.tfstate"
    region = "eu-west-1"
  }
}

module "pop_lisbon" {
  source   = "./modules/edge-pop"
  name     = "lis1"
  region   = "eu-south"
  capacity = var.default_capacity
}

module "pop_frankfurt" {
  source   = "./modules/edge-pop"
  name     = "fra1"
  region   = "eu-central"
  capacity = var.default_capacity * 2
}

module "pop_osaka" {
  source   = "./modules/edge-pop"
  name     = "osa1"
  region   = "ap-northeast"
  capacity = var.default_capacity
}
