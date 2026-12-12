// ONDC / Beckn Protocol Adapter (search, select, init, confirm)
export function toBecknSearchResponse(outlet, items) {
  return {
    context: { domain: 'ONDC:RET11', action: 'on_search', version: '1.2.0', bpp_id: 'nomnom.in' },
    message: {
      catalog: {
        'bpp/providers': [{
          id: outlet.outletId || outlet.outlet_id,
          descriptor: { name: outlet.name },
          items: items.map((it) => ({
            id: it.itemId || it.item_id,
            descriptor: { name: it.name },
            price: { currency: 'INR', value: String(it.priceInr ?? it.price_inr) },
          })),
        }],
      },
    },
  };
}

export function toBecknConfirmResponse(order) {
  return {
    context: { domain: 'ONDC:RET11', action: 'on_confirm', version: '1.2.0', bpp_id: 'nomnom.in' },
    message: {
      order: {
        id: order.orderId,
        state: order.status,
        quote: { price: { currency: 'INR', value: String(order.finalPayable) } },
      },
    },
  };
}
