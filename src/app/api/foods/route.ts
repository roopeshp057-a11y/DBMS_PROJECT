import { NextResponse } from 'next/server';
import { inMemoryData, queryMySQL } from '@/lib/db';

// GET /api/foods — return all food items
export async function GET() {
  return NextResponse.json({ foods: inMemoryData.food_items });
}

// POST /api/foods — add a new food item to the menu
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { food_name, category, unit_cost, selling_price, canteen_id = 1 } = body;

    // Basic validation
    if (!food_name || !category || !unit_cost || !selling_price) {
      return NextResponse.json(
        { error: 'food_name, category, unit_cost, and selling_price are required.' },
        { status: 400 }
      );
    }
    if (parseFloat(selling_price) < parseFloat(unit_cost)) {
      return NextResponse.json(
        { error: 'Selling price must be greater than or equal to unit cost.' },
        { status: 400 }
      );
    }

    const newFood = {
      food_id: inMemoryData.food_items.length + 1,
      canteen_id: parseInt(canteen_id, 10),
      food_name: food_name.trim(),
      category,
      unit_cost: parseFloat(unit_cost),
      selling_price: parseFloat(selling_price),
    };

    // Try live MySQL insert
    const sql = `
      INSERT INTO food_items (canteen_id, food_name, category, unit_cost, selling_price)
      VALUES (?, ?, ?, ?, ?)
    `;
    const live = await queryMySQL(sql, [
      newFood.canteen_id,
      newFood.food_name,
      newFood.category,
      newFood.unit_cost,
      newFood.selling_price,
    ]);

    if (live) {
      newFood.food_id = (live as any).insertId;
    }

    // Always add to in-memory so UI reflects immediately
    inMemoryData.food_items.push(newFood);

    return NextResponse.json({
      success: true,
      message: `"${newFood.food_name}" added to the menu successfully!`,
      food: newFood,
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

