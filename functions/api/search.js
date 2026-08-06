export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const q = url.searchParams.get('q');

  // 若沒有提供查詢關鍵字，回傳空陣列
  if (!q || q.trim() === '') {
    return Response.json({ results: [] });
  }

  const keyword = `%${q.trim()}%`;

  try {
    const query = `
      SELECT
        c.card_name,
        c.bank_name,
        p.plan_name,
        r.reward_rate,
        r.reward_type,
        r.condition_note,
        m.merchant_name
      FROM Merchants m
      JOIN Reward_Rules r ON m.merchant_id = r.merchant_id
      JOIN Reward_Plans p ON r.plan_id = p.plan_id
      JOIN Cards c ON p.card_id = c.card_id
      WHERE (m.merchant_name LIKE ? OR m.keywords LIKE ?)
        AND (r.end_date >= DATE('now') OR r.end_date IS NULL OR r.end_date = '')
      ORDER BY r.reward_rate DESC
    `;

    // 執行 D1 資料庫查詢，防範 SQL Injection 由 bind 參數處理
    const { results } = await env.DB.prepare(query)
      .bind(keyword, keyword)
      .all();

    return Response.json({ results });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
