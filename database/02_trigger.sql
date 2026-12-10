USE OrderBookDB;
GO

CREATE OR ALTER TRIGGER trg_ReduceStock
ON OrderLine
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM inserted
        WHERE quantity <= 0
    )
    BEGIN
        RAISERROR('Quantity must be greater than zero', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END

    -- Check if any inserted StockProduct doesn't have enough stock
    IF EXISTS (
        SELECT 1 
        FROM inserted i
        JOIN StockProduct sp ON i.product_id = sp.product_id
        WHERE sp.quantity_in_stock < i.quantity
    )
    BEGIN
        -- Raise the custom error required by the guide
        RAISERROR('Not enough stock', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END

    -- If we reach here, there is enough stock. Deduct it.
    UPDATE sp
    SET sp.quantity_in_stock = sp.quantity_in_stock - i.quantity
    FROM StockProduct sp
    JOIN inserted i ON sp.product_id = i.product_id;
END;
GO