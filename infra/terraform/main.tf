terraform {
  required_version = ">= 1.7.0"
}
# Provisioning EKS/GKE Cluster, VPC, RDS PostgreSQL 16 (PostGIS), Redis Cluster & S3 Buckets for Nom Nom
variable "region" { default = "ap-south-1" }
variable "environment" { default = "pilot-sector78" }
