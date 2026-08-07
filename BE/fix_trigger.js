const oracledb = require('oracledb');
oracledb.initOracleClient = undefined;
oracledb.thin = true;

const dbConfig = {
  user: 'system',
  password: '287419',
  connectString: 'localhost:1521/xe',
};

async function fixTrigger() {
  let connection;
  try {
    connection = await oracledb.getConnection(dbConfig);
    console.log('Connected to Oracle. Fixing trigger...');

    const ddl = `
CREATE OR REPLACE TRIGGER trg_update_order_total
FOR INSERT OR UPDATE OR DELETE ON ORDER_ITEMS
COMPOUND TRIGGER

  -- Collection to hold all affected order IDs
  TYPE t_order_id_list IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
  g_order_ids t_order_id_list;
  g_idx       PLS_INTEGER := 0;

  -- Step 1: Capture ORDER_ID after each row (safe – no SELECT on ORDER_ITEMS)
  AFTER EACH ROW IS
  BEGIN
    g_idx := g_idx + 1;
    IF DELETING THEN
      g_order_ids(g_idx) := :OLD.ORDER_ID;
    ELSE
      g_order_ids(g_idx) := :NEW.ORDER_ID;
    END IF;
  END AFTER EACH ROW;

  -- Step 2: Recalculate totals after the full statement (ORDER_ITEMS no longer mutating)
  AFTER STATEMENT IS
  BEGIN
    FOR i IN 1 .. g_order_ids.COUNT LOOP
      UPDATE ORDERS
      SET TOTAL_AMOUNT = (
        SELECT NVL(SUM(QUANTITY * UNIT_PRICE), 0)
        FROM ORDER_ITEMS
        WHERE ORDER_ID = g_order_ids(i)
      )
      WHERE ORDER_ID = g_order_ids(i);
    END LOOP;
  END AFTER STATEMENT;

END trg_update_order_total;`;

    await connection.execute(ddl);
    console.log('✅ Compound trigger created successfully!');
    
  } catch (err) {
    console.error('Error applying fix:', err);
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (e) {
        console.error(e);
      }
    }
  }
}

fixTrigger();
