const axios = require('axios');

// Carrier detection patterns (có thể mở rộng thêm)
const CARRIER_PATTERNS = {
  'GHN': /^(GHN|GHN|GA\d+)$/i,
  'GHTK': /^(GHTK|GHTK\d+)$/i,
  'ViettelPost': /^(VTP|VT\d+)$/i,
  'VietnamPost': /^(VN\d+|EA\d+)$/i,
  'J&T': /^(JT\d+|J&T)$/i,
  'NinjaVan': /^(NV\d+|NVN\d+)$/i,
  'ShopeeExpress': /^(SPX\d+|SPX)$/i,
  'LazadaExpress': /^(LEX\d+|LEX)$/i,
  'BestExpress': /^(BEST\d+|BEST)$/i,
  'Kerry': /^(KRY\d+|KRY)$/i,
  'GrabExpress': /^(GRAB\d+|GRAB)$/i,
};

// Default carrier if detection fails
const DEFAULT_CARRIER = 'GHN';

/**
 * Detect carrier from tracking number
 */
function detectCarrier(trackingNumber) {
  if (!trackingNumber) return DEFAULT_CARRIER;

  for (const [carrier, pattern] of Object.entries(CARRIER_PATTERNS)) {
    if (pattern.test(trackingNumber)) {
      return carrier;
    }
  }

  return DEFAULT_CARRIER;
}

/**
 * Track package using carrier API
 * NOTE: Đây là placeholder - bạn cần tích hợp API thực tế của từng carrier
 */
async function trackPackage(trackingNumber, carrier) {
  try {
    // Đây là mock data - bạn cần thay thế bằng API thực tế
    // Mỗi carrier có API khác nhau, ví dụ:

    switch (carrier) {
      case 'GHN':
        return await trackGHN(trackingNumber);
      case 'GHTK':
        return await trackGHTK(trackingNumber);
      case 'ViettelPost':
        return await trackViettelPost(trackingNumber);
      case 'VietnamPost':
        return await trackVietnamPost(trackingNumber);
      case 'ShopeeExpress':
        return await trackShopeeExpress(trackingNumber);
      default:
        return await trackGeneric(trackingNumber, carrier);
    }
  } catch (error) {
    throw new Error(`Tracking failed: ${error.message}`);
  }
}

// Mock tracking functions - Thay thế bằng API thực tế
async function trackGHN(trackingNumber) {
  try {
    const response = await axios.post(
      'https://fe-online-gateway.ghn.vn/order-tracking/public-api/client/tracking-logs',
      {
        order_code: trackingNumber
      },
      {
        headers: {
          'accept': 'application/json',
          'accept-language': 'vi,en-US;q=0.9,en;q=0.8',
          'content-type': 'application/json',
          'origin': 'https://donhang.ghn.vn',
          'priority': 'u=1, i',
          'referer': 'https://donhang.ghn.vn/',
          'sec-ch-ua': '"Not(A:Brand";v="8", "Chromium";v="144", "Microsoft Edge";v="144"',
          'sec-ch-ua-mobile': '?0',
          'sec-ch-ua-platform': '"Windows"',
          'sec-fetch-dest': 'empty',
          'sec-fetch-mode': 'cors',
          'sec-fetch-site': 'same-site',
          'token': '[object Object]', // As requested by user
          'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36 Edg/144.0.0.0'
        }
      }
    );

    const data = response.data.data;
    if (!data || !data.order_info) {
      throw new Error('No order info returned from GHN API');
    }

    const orderInfo = data.order_info;
    const trackingLogs = data.tracking_logs || [];

    // Map GHN events to our format
    const events = trackingLogs.map(log => ({
      date: new Date(log.action_at),
      status: log.status_name || log.status,
      location: log.location ? log.location.address : ''
    }));

    return {
      trackingNumber: orderInfo.order_code,
      carrier: 'GHN',
      status: orderInfo.status_name || orderInfo.status,
      events: events.reverse(),
      estimatedDelivery: orderInfo.leadtime ? new Date(orderInfo.leadtime) : null,
      sender: {
        name: orderInfo.from_name || '',
        phone: orderInfo.from_phone || '',
        address: orderInfo.from_address || ''
      },
      receiver: {
        name: orderInfo.to_name || '',
        phone: orderInfo.to_phone || '',
        address: orderInfo.to_address || ''
      }
    };
  } catch (error) {
    if (error.response && error.response.data) {
      throw new Error(`GHN API Error: ${JSON.stringify(error.response.data)}`);
    }
    throw error;
  }
}

async function trackGHTK(trackingNumber) {
  try {
    const commonHeaders = {
      'accept': 'application/json',
      'accept-language': 'vi,en-US;q=0.9,en;q=0.8',
      'origin': 'https://i.ghtk.vn',
      'priority': 'u=1, i',
      'referer': 'https://i.ghtk.vn/',
      'rtoken': '0cAFcWeA6LZgi9lJGZKCSIzG2k6os73rlU0ex67wqTxFzuuOBwEeVVnDEg-KuezpOFEDxkIb94rikoEcUO9AL8zNO4H44BlKwBIusiF8cdYnHd072breAoNy9pJf97PoqQ87CffsXahyNDAxJPc-Ngz__-xuVE5VZ6LlvyGZNPOHREOzEOpHHEcGTaTArWW4xEWGXZkoYb_D8BTznj06W6cntG4VO8setjEbQiDLDkB_3vGiPrJhGNIfLSXRcwSorN7IxdTUaMRy9L0ONwUIrpKmTVN3mqqW_4cuHFqufxdKqWy5uhLocsL3WrwMaMKfl5xaLB3nRcBqLK1I2ZnPrwRKA4wPe8GyQS6ukB68rwc6u-pRc02ifvE5eY_WqGpHPKc6y8Dme0PSWsLtHhHFQgb7uph3n-8A668oaBdlUeYu8lupYY8Ic_5WwFhlTVNpDpchsK061MzWWQJBDm5lXJS1MFeAtb8-Hc-GcBPpo3gqL16F_nLkmAV1gUlyre050BtN8HEsjdIMuD5pzOTed7kSdNLUhuYE7ZjTTaQ2AX93XD6LjS8GO3niHcgXYHUWO2Xkw8nF-12Bc7EHcLhAHyBM-6-_89COL2UQMpGIzZD8XQSdRQSrYwNwTfbjtWJPXs_ROzbzu4jA4eEtXZGsl-Bg408RyC8yIf0q9ahGRUXP7egm1cMXsd3OoSLILe8ckR-hKSJwJrzK4Rrgz01GJ7hnJ9pFu-LUO7Vk3AXH3YA-Lmu7PaDlqRHvs-SbMmDs2lHedEgI3vvFnV6JmFjl7c6EgYx4YMQXqqhqfmRTmbrCvk_tO95icrfbsS-qv7YnPwgqE50L3ZdXiEw8IF_UYIiSPF1g3vM16BSP-0jbuRAPhQ_b_KiuxAxaC9AmKr4ncvwQyiP0TU4WH2w_GwWsHO_WqimSoAFGygqaMenhtJqUhl4jZ2rim-uDnXkIl6GZ3de8MGfcsqB-GFOW99xyRC2UcNC4TjpdWQNZedn7V3uVZGYoOGCBKLmnT62bw2qaEXq8Hr0frR-ZnCF_lII2dkUFJ8c5xhBMCFYFNIbVfsy8A4BH6Ub_YtpFNCKjpr0R8vp8abqFHipgWSL0VGDplVfcpTlxbo4g0StLUNqRRpxKIhteRye9Er0JBVP2Spfo94lNta_MPxpu_1-1ClJysdm1cL77wtizqJYsU7EyBrlkPDu1bgwFQI3VzHIKLPy_XVoteZCQhorRKUJVDgBpXq49REiqbpdQkT_bQhDn3sXaOp88mQhciU7r1vEIE7gKyTQt0xNlK6dPKb_pawZyONvSyj1_UfSYv4faqmExh9mIHe1oXMdZExTrNNAYmsBP_N96KDRAuSspsAafEtubw1VMmMGZRQzyjhb1M2oCMgh-aJsXzK5q9Gq_0Wa4tp9CDBFXzW15jtB3AAOaKlI7PquC10Mzxf6z8_GUjvnBuJhltx0eE8C2Bg3UQUKyjUpiZzdTFy6d3z-4Abl5V5hqJM6lwzW6yPYfJ4Eu71KIbRc2YiTAO7PqU6iThE9of9fYjqEwYIz8rfYx65VoZUXHQJ_jkHx2ZPTGYQlDtNWXgowTmWDWwBYidSzbW8GyyduB4YWvgipuDtIOXTUxL_dVPKauYdgEh3-a1oDRCSq8tI9UZaMRX-NBlOouw',
      'rtype': 'score',
      'sec-ch-ua': '"Not(A:Brand";v="8", "Chromium";v="144", "Microsoft Edge";v="144"',
      'sec-ch-ua-mobile': '?0',
      'sec-ch-ua-platform': '"Windows"',
      'sec-fetch-dest': 'empty',
      'sec-fetch-mode': 'cors',
      'sec-fetch-site': 'cross-site',
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36 Edg/144.0.0.0'
    };

    // 1. Get package status and info
    const response = await axios.get(
      `https://iggw-service.giaohangtietkiem.vn/api/v2/package-tracking/get-package?q=${trackingNumber}`,
      { headers: commonHeaders }
    );

    const resData = response.data;
    if (!resData || !resData.success || !resData.data) {
      throw new Error('GHTK API returned unsuccessful response or no data');
    }

    const packageData = resData.data;
    const trackingSession = packageData.tracking_session;

    // 2. Get detailed info (sender/receiver)
    let details = {};
    if (trackingSession) {
      try {
        const detailResponse = await axios.get(
          `https://iggw-service.giaohangtietkiem.vn/api/v2/package-tracking/package-detail?tracking_session=${trackingSession}`,
          { headers: commonHeaders }
        );
        if (detailResponse.data && detailResponse.data.success) {
          details = detailResponse.data.data;
        }
      } catch (err) {
        console.warn('Failed to get GHTK package details:', err.message);
      }
    }

    // Map events
    const timelines = packageData.aggregated_timelines || [];
    const events = timelines.map(item => ({
      date: new Date(item.timestamp * 1000),
      status: item.content,
      location: '' // GHTK simplified API often doesn't give explicit location per event in this list
    }));

    return {
      trackingNumber: trackingNumber,
      carrier: 'GHTK',
      status: packageData.status ? packageData.status.name : 'Unknown',
      events: events,
      estimatedDelivery: null,
      sender: {
        name: details.sender ? details.sender.name : '',
        phone: '', // Not provided in example response
        address: details.sender ? details.sender.address : ''
      },
      receiver: {
        name: details.receiver ? details.receiver.name : '',
        phone: '', // Not provided in example response
        address: details.receiver ? details.receiver.address : ''
      }
    };
  } catch (error) {
    if (error.response && error.response.data) {
      throw new Error(`GHTK API Error: ${JSON.stringify(error.response.data)}`);
    }
    throw error;
  }
}

async function trackViettelPost(trackingNumber) {
  return {
    trackingNumber,
    carrier: 'ViettelPost',
    status: 'Pending',
    events: [],
    estimatedDelivery: null
  };
}

async function trackVietnamPost(trackingNumber) {
  return {
    trackingNumber,
    carrier: 'VietnamPost',
    status: 'Pending',
    events: [],
    estimatedDelivery: null
  };
}

async function trackShopeeExpress(trackingNumber) {
  try {
    const response = await axios.get(
      `https://spx.vn/shipment/order/open/order/get_order_info?spx_tn=${trackingNumber}&language_code=vi`,
      {
        headers: {
          'accept': 'application/json, text/plain, */*',
          'accept-language': 'vi,en-US;q=0.9,en;q=0.8',
          'priority': 'u=1, i',
          'referer': `https://spx.vn/track?${trackingNumber}`,
          'sec-ch-ua': '"Not(A:Brand";v="8", "Chromium";v="144", "Microsoft Edge";v="144"',
          'sec-ch-ua-mobile': '?0',
          'sec-ch-ua-platform': '"Windows"',
          'sec-fetch-dest': 'empty',
          'sec-fetch-mode': 'cors',
          'sec-fetch-site': 'same-origin',
          'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36 Edg/144.0.0.0',
          'cookie': 'app_lang=vi; _gcl_au=1.1.20105516.1767350411; _med=refer; _ga=GA1.1.636789422.1767350411; _ga_0LFKSTZTGT=GS2.1.s1767350411$o1$g1$t1767350413$j58$l0$h0'
        }
      }
    );

    const res = response.data;
    if (res.retcode !== 0 || !res.data || !res.data.sls_tracking_info) {
      throw new Error('No data returned from SPX API or invalid response');
    }

    const info = res.data.sls_tracking_info;
    const records = info.records || [];

    // Map SPX events
    const events = records.map(record => ({
      date: new Date(record.actual_time * 1000), // SPX uses unix timestamp in seconds
      status: record.description || record.tracking_name, // Prioritize Vietnamese description
      location: record.current_location ? (record.current_location.full_address || record.current_location.location_name) : ''
    }));

    return {
      trackingNumber: trackingNumber,
      carrier: 'ShopeeExpress',
      status: records.length > 0 ? (records[0].description || records[0].tracking_name) : 'Unknown', // Prioritize Vietnamese
      events: events,
      estimatedDelivery: null,
      sender: {
        name: '',
        phone: '',
        address: ''
      },
      receiver: {
        name: info.receiver_name || '',
        phone: '',
        address: ''
      }
    };

  } catch (error) {
    if (error.response && error.response.data) {
      throw new Error(`SPX API Error: ${JSON.stringify(error.response.data)}`);
    }
    throw error;
  }
}

async function trackGeneric(trackingNumber, carrier) {
  return {
    trackingNumber,
    carrier,
    status: 'Unknown',
    events: [],
    estimatedDelivery: null,
    note: 'Carrier API not implemented yet'
  };
}

module.exports = {
  detectCarrier,
  trackPackage
};

