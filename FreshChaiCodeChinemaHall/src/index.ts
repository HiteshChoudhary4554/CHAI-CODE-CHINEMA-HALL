import http from 'node:http';
import { createServerApplication } from './app/index.js';

async function main() {
    try {
        const server = http.createServer(createServerApplication());
        const PORT =  process.env.PORT || 8080;
        server.listen(PORT, () => {
            console.log(`server runing at PORT : ${PORT}`);
        })
        
    } catch (error) {
        console.log("Error starting http server");
        throw error
    }
}

main();