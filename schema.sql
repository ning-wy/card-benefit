-- 1. Cards (信用卡表)
DROP TABLE IF EXISTS Reward_Rules;
DROP TABLE IF EXISTS Merchants;
DROP TABLE IF EXISTS Reward_Plans;
DROP TABLE IF EXISTS Cards;

CREATE TABLE Cards (
card_id TEXT PRIMARY KEY,
bank_name TEXT NOT NULL,
card_name TEXT NOT NULL
);
-- 2. Reward_Plans (權益方案表)
CREATE TABLE Reward_Plans (
plan_id TEXT PRIMARY KEY,
card_id TEXT NOT NULL,
plan_name TEXT NOT NULL,
FOREIGN KEY (card_id) REFERENCES Cards(card_id)
);
-- 3. Merchants (品牌通路表)
CREATE TABLE Merchants (
merchant_id TEXT PRIMARY KEY,
merchant_name TEXT NOT NULL,
category TEXT,
keywords TEXT -- 儲存 JSON 字串,例如 '["蝦皮", "shopee"]'
);
-- 4. Reward_Rules (回饋規則核心表)
CREATE TABLE Reward_Rules (
rule_id TEXT PRIMARY KEY,
plan_id TEXT NOT NULL,
merchant_id TEXT,
reward_rate REAL NOT NULL,
reward_type TEXT NOT NULL,
start_date TEXT,
end_date TEXT,
condition_note TEXT,
FOREIGN KEY (plan_id) REFERENCES Reward_Plans(plan_id),
FOREIGN KEY (merchant_id) REFERENCES Merchants(merchant_id)
);
