#!/bin/bash

echo "Waiting for LocalStack to be ready..."
sleep 2

echo "Creating S3 bucket: moje-badania-test"
awslocal s3 mb s3://moje-badania-test --region eu-central-1

echo "Creating S3 bucket: moje-badania"
awslocal s3 mb s3://moje-badania --region eu-central-1


echo "LocalStack initialization completed successfully!"
