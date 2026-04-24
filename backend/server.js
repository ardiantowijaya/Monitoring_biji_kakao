const http = require('http');
const app = require('./app');
const initSocket = require('./socket/socket');

const PORT = 3000;

const server = http.createServer(app);
const io = initSocket(server);

// Simpan instance io di app agar bisa diakses dari controller
app.set('io', io);

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

