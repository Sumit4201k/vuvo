declare module '@aws-sdk/client-s3' {
  import type { Readable } from 'node:stream';

  export interface S3ClientConfig {
    region?: string;
    credentials?: {
      accessKeyId: string;
      secretAccessKey: string;
    };
  }

  export interface PutObjectCommandInput {
    Bucket: string;
    Key: string;
    Body: Readable | Buffer | Uint8Array | string;
    ContentType?: string;
  }

  export interface DeleteObjectCommandInput {
    Bucket: string;
    Key: string;
  }

  export class PutObjectCommand {
    readonly input: PutObjectCommandInput;
    constructor(input: PutObjectCommandInput);
  }

  export class DeleteObjectCommand {
    readonly input: DeleteObjectCommandInput;
    constructor(input: DeleteObjectCommandInput);
  }

  export class S3Client {
    constructor(configuration: S3ClientConfig);
    send<TOutput = unknown>(command: PutObjectCommand | DeleteObjectCommand): Promise<TOutput>;
  }
}
