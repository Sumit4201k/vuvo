terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

# ================= Variable Definitions =================

variable "aws_region" {
  type    = string
  default = "ap-south-1" # Mumbai region (free tier eligible)
}

variable "bucket_name" {
  type        = string
  description = "A unique name for your S3 bucket"
  default     = "vuvo-media-storage-99" # Unique bucket name
}

# ================= Providers Configuration =================

provider "aws" {
  region = var.aws_region
}

# ================= AWS S3 Media Storage (For ImageKit CDN) =================

resource "aws_s3_bucket" "vuvo_bucket" {
  bucket        = var.bucket_name
  force_destroy = true # Allows destroying bucket with objects inside during cleanup
}

# Enable public read access settings so ImageKit CDN can pull files seamlessly
resource "aws_s3_bucket_public_access_block" "block_public" {
  bucket = aws_s3_bucket.vuvo_bucket.id

  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

# Create S3 Bucket Policy to allow public reading of files by ImageKit CDN
resource "aws_s3_bucket_policy" "allow_public_read" {
  depends_on = [aws_s3_bucket_public_access_block.block_public]

  bucket = aws_s3_bucket.vuvo_bucket.id
  policy = data.aws_iam_policy_document.public_read_policy.json
}

# Define Public Read Policy
data "aws_iam_policy_document" "public_read_policy" {
  statement {
    sid       = "PublicReadGetObject"
    effect    = "Allow"
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.vuvo_bucket.arn}/*"]

    principals {
      type        = "*"
      identifiers = ["*"]
    }
  }
}

# ================= AWS EC2 Server Setup (₹0 Free Tier) =================

# 1. Firewall (Security Group): Opens ports 80 (HTTP) and 22 (SSH)
resource "aws_security_group" "vuvo_sg" {
  name        = "vuvo-server-security-group-v3"
  description = "Allow HTTP and SSH traffic"

  ingress {
    description = "SSH access"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "Web traffic"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTPS traffic"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# 2. EC2 Instance Launch
resource "aws_instance" "vuvo_server" {
  ami           = "ami-0ad21ae1d0696ad58" # Ubuntu 24.04 LTS AMI (Mumbai region)
  instance_type = "t3.micro"             # t3.micro is the standard Free Tier instance type in ap-south-1
  
  security_groups = [aws_security_group.vuvo_sg.name]

  tags = {
    Name = "Vuvo-Backend-Server"
  }
}

# ================= Outputs =================

output "aws_region" {
  value = var.aws_region
}

output "s3_bucket_name" {
  value = aws_s3_bucket.vuvo_bucket.id
}

output "s3_bucket_url" {
  value = "https://${aws_s3_bucket.vuvo_bucket.id}.s3.${var.aws_region}.amazonaws.com"
}

output "ec2_public_ip" {
  value = aws_instance.vuvo_server.public_ip
}
