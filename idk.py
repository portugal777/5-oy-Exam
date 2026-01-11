# Caesar Cipher.
import base64

message = 'Hello, Bobur!'
print(f'Message: {message}')

key = 107
print(f'Key: {key}')

m_decimal = [ord(i) for i in message]
print(f'Decimal value: {m_decimal}')

m_enc = [(i + key) % 256 for i in m_decimal]
print(f'Encrypted value: {m_enc}')

s_enc = ''.join([chr(i) for i in m_enc])

b_enc = base64.b64encode(s_enc.encode('utf-8')).decode('utf-8')
print(f'Encrypted value: {b_enc}')