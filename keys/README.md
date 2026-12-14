# رفيق — Android signing key (encrypted)

`rafiq.keystore.enc` is the PKCS12 keystore for the رفيق app (package `com.ahmedmagdy.rafiq`,
alias `rafiq`, SHA-256 `75:45:20:B5:91:8C:A7:8B:DE:18:0E:31:F7:8D:62:D4:F9:46:4B:EE:BF:E8:4D:D9:A8:88:37:B5:F8:78:0B:35`),
encrypted with AES-256-CBC (PBKDF2, 200000 iterations).

Decrypt with the passphrase stored in the vault entry `rafiq-android-signing-key`:

    openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in keys/rafiq.keystore.enc -out rafiq.keystore -pass file:passphrase.txt

The same passphrase is the keystore password and the key password (both identical, alias `rafiq`).

This key signs every future رفيق build. Losing it means the app can never be updated in place.
