
import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";

import { gcm } from "@noble/ciphers/aes";

import {
    bytesToHex,
    hexToBytes,
    utf8ToBytes
} from "@noble/ciphers/utils";

export const ENCRYPTION_ALGORITHM = "AES-256-GCM";

export const ENCRYPTION_VERSION = 2;

const KEY_SIZE = 32;
const NONCE_SIZE = 12;

function getKeyName(userId) {
    const id = Number(userId);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error("Invalid encryption account.");
    }

    return `ims_inventory_key_v2_${id}`;
}

// ==========================================
// RETRIEVE ENCRYPTION KEY
// ==========================================

export async function getInventoryKey(
    userId,
    createIfMissing = false
) {
    const keyName = getKeyName(userId);

    const storedKey =
        await SecureStore.getItemAsync(keyName);

    if (storedKey) {
        const key = hexToBytes(storedKey);

        if (key.length !== KEY_SIZE) {
            throw new Error(
                "Invalid inventory encryption key."
            );
        }

        return key;
    }

    if (!createIfMissing) {
        throw new Error(
            "Inventory encryption key unavailable."
        );
    }

    const key =
        await Crypto.getRandomBytesAsync(KEY_SIZE);

    await SecureStore.setItemAsync(
        keyName,
        bytesToHex(key)
    );

    return key;
}

// ==========================================
// AUTHENTICATED METADATA
// ==========================================

function getAssociatedData(userId) {
    return utf8ToBytes(
        `ims-inventory:${Number(userId)}:v2`
    );
}

// ==========================================
// ENCRYPT INVENTORY
// ==========================================

export async function encryptInventory(
    userId,
    payload
) {
    const key = await getInventoryKey(
        userId,
        true
    );

    try {
        const nonce =
            await Crypto.getRandomBytesAsync(
                NONCE_SIZE
            );

        const cipher = gcm(
            key,
            nonce,
            getAssociatedData(userId)
        );

        const plaintext = utf8ToBytes(
            JSON.stringify(payload)
        );

        try {
            const ciphertext =
                cipher.encrypt(plaintext);

            return JSON.stringify({
                version: ENCRYPTION_VERSION,
                algorithm: ENCRYPTION_ALGORITHM,
                nonce: bytesToHex(nonce),
                ciphertext: bytesToHex(ciphertext)
            });

        } finally {
            plaintext.fill(0);
        }

    } finally {
        key.fill(0);
    }
}

// ==========================================
// DECRYPT INVENTORY
// ==========================================

export async function decryptInventory(
    userId,
    encryptedValue
) {
    const envelope = JSON.parse(encryptedValue);

    if (
        envelope.version !== ENCRYPTION_VERSION ||
        envelope.algorithm !== ENCRYPTION_ALGORITHM
    ) {
        throw new Error(
            "Unsupported inventory encryption version."
        );
    }

    const nonce = hexToBytes(envelope.nonce);

    if (nonce.length !== NONCE_SIZE) {
        throw new Error("Invalid encryption nonce.");
    }

    const key = await getInventoryKey(
        userId,
        false
    );

    try {
        const cipher = gcm(
            key,
            nonce,
            getAssociatedData(userId)
        );

        const plaintext = cipher.decrypt(
            hexToBytes(envelope.ciphertext)
        );

        try {
            const decoded =
                new TextDecoder().decode(plaintext);

            return JSON.parse(decoded);

        } finally {
            plaintext.fill(0);
        }

    } finally {
        key.fill(0);
    }
}

// ==========================================
// REMOVE ENCRYPTION KEY
// ==========================================

export async function deleteInventoryKey(userId) {
    await SecureStore.deleteItemAsync(
        getKeyName(userId)
    );
}
