const mineflayer = require('mineflayer');
const { Movements, goals } = require('mineflayer-pathfinder');
const pathfinder = require('mineflayer-pathfinder').pathfinder;
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Bot is running!'));
app.listen(3000, () => console.log('[WEB] Server started on port 3000'));

// Ambil konfigurasi dari Environment Variables
const username = process.env.MC_EMAIL;
const password = process.env.MC_PASSWORD;
const auth = process.env.MC_AUTH || 'microsoft';
const serverIP = process.env.MC_IP;
const serverPort = parseInt(process.env.MC_PORT) || 25565;
const mcVersion = process.env.MC_VERSION || false;

function createBot() {
    const bot = mineflayer.createBot({
        username,
        password,
        auth,
        host: serverIP,
        port: serverPort,
        version: mcVersion
    });

    bot.loadPlugin(pathfinder);
    const mcData = require('minecraft-data')(bot.version);
    const defaultMove = new Movements(bot, mcData);
    bot.settings.colorsEnabled = false;

    let spawnPos = null;

    bot.once('spawn', () => {
        console.log('[AfkBot] Bot joined the server');
        spawnPos = bot.entity.position.clone();

        // Anti AFK: lompat setiap 3 detik
        setInterval(() => {
            bot.setControlState('jump', true);
            setTimeout(() => bot.setControlState('jump', false), 500);
        }, 3000);

        // Jalan random radius 8 blok
        function walkRandom() {
            const radius = 8;
            const x = spawnPos.x + Math.floor(Math.random() * radius * 2 - radius);
            const y = spawnPos.y;
            const z = spawnPos.z + Math.floor(Math.random() * radius * 2 - radius);

            bot.pathfinder.setMovements(defaultMove);
            bot.pathfinder.setGoal(new goals.GoalBlock(x, y, z));
        }

        bot.on('goal_reached', () => {
            setTimeout(walkRandom, 5000);
        });

        walkRandom();
    });

    // Reconnect otomatis
    bot.on('end', () => {
        console.log('[AfkBot] Disconnected, reconnecting...');
        setTimeout(createBot, 5000);
    });
}

createBot();
