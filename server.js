const express = require('express');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;
const LOG_FILE = path.join(__dirname, 'logs', 'attacks.log');

// --- SETUP ---

// Ensure logs directory exists so the app doesn't crash
if (!fs.existsSync(path.join(__dirname, 'logs'))) {
    fs.mkdirSync(path.join(__dirname, 'logs'));
}

// Middleware
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));
app.use(helmet());
app.set('trust proxy', true); // Capture real attacker IPs

// --- HELPER FUNCTIONS ---

const sendDiscordAlert = async (data) => {
    const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
    if (!webhookUrl) {
        console.warn('⚠️ Discord Webhook URL missing in .env');
        return;
    }

    const embed = {
        title: "🚨 Honeypot Attack Detected",
        color: 15158332, // Red color
        fields: [
            { name: "IP Address", value: `\`${data.ip}\``, inline: true },
            { name: "Method", value: data.method, inline: true },
            { name: "Path", value: `\`${data.path}\``, inline: false },
            { name: "User Agent", value: data.userAgent || "Unknown", inline: false }
        ],
        timestamp: new Date()
    };

    try {
        await axios.post(webhookUrl, { embeds: [embed] });
    } catch (err) {
        console.error('Discord Alert Failed:', err.message);
    }
};

// --- THE TRAP (CATCH-ALL ROUTE) ---

app.all(/.*/, (req, res) => {
    const attackData = {
        timestamp: new Date().toISOString(),
        ip: req.ip || req.headers['x-forwarded-for'] || 'Unknown',
        method: req.method,
        path: req.originalUrl,
        userAgent: req.get('User-Agent'),
        payload: req.body,
        headers: req.headers
    };

    // 1. LOCAL: Print to terminal (Red text for demo)
    console.log(`\x1b[31m[!] ${attackData.method} to ${attackData.path} from ${attackData.ip}\x1b[0m`);

    // 2. REMOTE: Send to Discord
    sendDiscordAlert(attackData); 

    // 3. PERSISTENT: Save to file for Dashboard
    try {
        fs.appendFileSync(LOG_FILE, JSON.stringify(attackData) + '\n');
    } catch (err) {
        console.error('File logging failed:', err);
    }

    // 4. RESPONSE: Generic success to keep them probing
    res.status(200).json({ 
        status: "success", 
        info: "request_logged" 
    });
});

// --- START SERVER ---

app.listen(PORT, () => {
    console.log(`\x1b[32m[+] Honeypot Active\x1b[0m`);
    console.log(`[+] Listening on Port: ${PORT}`);
    console.log(`[+] Log File: ${LOG_FILE}`);
    console.log(`-----------------------------------`);
});
