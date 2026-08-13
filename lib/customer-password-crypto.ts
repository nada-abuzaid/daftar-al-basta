import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
} from 'crypto';

const ALGORITHM = 'aes-256-gcm';

function getEncryptionKey(): Buffer {
  const key = process.env.CUSTOMER_PASSWORD_ENCRYPTION_KEY;

  if (!key) {
    throw new Error(
      'CUSTOMER_PASSWORD_ENCRYPTION_KEY is not configured.',
    );
  }

  const buffer = Buffer.from(key, 'hex');

  if (buffer.length !== 32) {
    throw new Error(
      'CUSTOMER_PASSWORD_ENCRYPTION_KEY must be 32 bytes.',
    );
  }

  return buffer;
}

export function encryptCustomerPassword(
  password: string,
): string {
  const key = getEncryptionKey();

  const iv = randomBytes(12);

  const cipher = createCipheriv(
    ALGORITHM,
    key,
    iv,
  );

  const encrypted = Buffer.concat([
    cipher.update(password, 'utf8'),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString('base64'),
    authTag.toString('base64'),
    encrypted.toString('base64'),
  ].join('.');
}

export function decryptCustomerPassword(
  encryptedValue: string,
): string {
  const key = getEncryptionKey();

  const [ivBase64, tagBase64, encryptedBase64] =
    encryptedValue.split('.');

  if (!ivBase64 || !tagBase64 || !encryptedBase64) {
    throw new Error('Invalid encrypted password format.');
  }

  const decipher = createDecipheriv(
    ALGORITHM,
    key,
    Buffer.from(ivBase64, 'base64'),
  );

  decipher.setAuthTag(
    Buffer.from(tagBase64, 'base64'),
  );

  const decrypted = Buffer.concat([
    decipher.update(
      Buffer.from(encryptedBase64, 'base64'),
    ),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
}