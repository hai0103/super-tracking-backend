const { trackPackage } = require('./services/trackingService');

async function test() {
    try {
        console.log("Testing GHN Tracking...");
        const result = await trackPackage('GA6KBDBD', 'GHN');
        console.log("Result:", JSON.stringify(result, null, 2));
    } catch (error) {
        console.error("Error:", error.message);
        if (error.response) {
            console.error("API Response Error:", error.response.data);
        }
    }
}

test();
