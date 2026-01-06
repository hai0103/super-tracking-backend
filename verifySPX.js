const { trackPackage } = require('./services/trackingService');

async function test() {
    try {
        console.log("Testing Shopee Express Tracking...");
        const result = await trackPackage('SPXVN05938348620A', 'ShopeeExpress');
        console.log("Result:", JSON.stringify(result, null, 2));
    } catch (error) {
        console.error("Error:", error.message);
        if (error.response) {
            console.error("API Response Error:", error.response.data);
        }
    }
}

test();
