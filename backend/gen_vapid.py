from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import serialization
import base64

def urlsafe_b64encode(data):
    return base64.urlsafe_b64encode(data).decode('utf-8').replace('=', '')

# Generate SECP256R1 key
private_key = ec.generate_private_key(ec.SECP256R1())
public_key = private_key.public_key()

# Get private key bytes
private_bytes = private_key.private_numbers().private_value.to_bytes(32, byteorder='big')
private_b64 = urlsafe_b64encode(private_bytes)

# Get public key bytes (uncompressed format)
public_bytes = public_key.public_bytes(
    encoding=serialization.Encoding.X962,
    format=serialization.PublicFormat.UncompressedPoint
)
public_b64 = urlsafe_b64encode(public_bytes)

print(f"VAPID_PUBLIC_KEY={public_b64}")
print(f"VAPID_PRIVATE_KEY={private_b64}")
