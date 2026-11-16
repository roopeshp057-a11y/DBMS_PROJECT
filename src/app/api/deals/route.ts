import { NextResponse } from 'next/server';
import { inMemoryData } from '@/lib/db';

export async function GET() {
  return NextResponse.json({
    deals: inMemoryData.surplus_deals,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { food_id, surplus_qty, discount_percent = 50 } = body;

    const food = inMemoryData.food_items.find(f => f.food_id === parseInt(food_id, 10));
    if (!food) {
      return NextResponse.json({ error: 'Food item not found' }, { status: 404 });
    }

    const discount = parseFloat(discount_percent) / 100;
    const flashPrice = Number((food.selling_price * (1 - discount)).toFixed(2));

    const newDeal = {
      deal_id: inMemoryData.surplus_deals.length + 1,
      batch_id: inMemoryData.daily_batches.length,
      food_id: food.food_id,
      food_name: food.food_name,
      surplus_qty: parseInt(surplus_qty, 10) || 15,
      original_price: food.selling_price,
      discount_percent: parseFloat(discount_percent),
      flash_price: flashPrice,
      expires_at: '04:00 PM (Hostel Clearance)',
      is_claimed: false,
    };

    inMemoryData.surplus_deals.unshift(newDeal);

    return NextResponse.json({
      success: true,
      message: 'Surplus Flash Deal published successfully to campus kiosk!',
      deal: newDeal,
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

// PATCH /api/deals — update surplus_qty or discount_percent for a deal
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { deal_id, delta, discount_percent } = body;

    const deal = inMemoryData.surplus_deals.find(d => d.deal_id === parseInt(deal_id, 10));
    if (!deal) {
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
    }

    // Update quantity if delta provided
    if (delta !== undefined) {
      const newQty = (deal.surplus_qty || 0) + parseInt(delta, 10);
      if (newQty < 0) {
        return NextResponse.json({ error: 'Surplus quantity cannot go below zero' }, { status: 400 });
      }
      deal.surplus_qty = newQty;
    }

    // Update discount % and recalculate flash price if discount_percent provided
    if (discount_percent !== undefined) {
      const pct = parseFloat(discount_percent);
      if (pct < 0 || pct > 100) {
        return NextResponse.json({ error: 'Discount must be between 0 and 100' }, { status: 400 });
      }
      deal.discount_percent = pct;
      deal.flash_price = Number((deal.original_price * (1 - pct / 100)).toFixed(2));
    }

    return NextResponse.json({ success: true, deal });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

// DELETE /api/deals — remove a deal by deal_id
export async function DELETE(request: Request) {
  try {
    const body = await request.json();
    const { deal_id } = body;

    const idx = inMemoryData.surplus_deals.findIndex(d => d.deal_id === parseInt(deal_id, 10));
    if (idx === -1) {
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
    }

    inMemoryData.surplus_deals.splice(idx, 1);
    return NextResponse.json({ success: true, message: 'Deal removed from kiosk.' });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
