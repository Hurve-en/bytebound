const schema = `
CREATE TABLE members(id INTEGER PRIMARY KEY, name TEXT, city TEXT, mentor INTEGER REFERENCES members);
CREATE TABLE products(id INTEGER PRIMARY KEY, item TEXT, price INTEGER);
CREATE TABLE orders(id INTEGER PRIMARY KEY, buyer INTEGER REFERENCES members, product INTEGER REFERENCES products, qty INTEGER, day TEXT, paid INTEGER);
`;
const sample = `
INSERT INTO members VALUES (1,'Ana','Cebu',NULL),(2,'Ben','Manila',1),(3,'Ari','Cebu',1),(4,'Joy',NULL,2);
INSERT INTO products VALUES (1,'Pen',5),(2,'Notebook',20),(3,'Tape',10),(4,'Bag',40);
INSERT INTO orders VALUES (1,2,1,2,'2024-02-01',1),(2,1,2,1,'2024-02-28',0),(3,1,1,4,'2024-02-29',1),(4,3,3,1,'2024-03-01',0),(5,2,2,1,'2024-03-01',1);
`;
const alternate = `
INSERT INTO members VALUES (10,'Dan','Baguio',NULL),(3,'Ann',NULL,10),(1,'Alan','Manila',3),(7,'Jo','Cebu',3),(5,'Ana','Cebu',NULL),(12,'Ava',NULL,1);
INSERT INTO products VALUES (9,'Bag',30),(1,'Pads',30),(8,'Pin',1),(4,'Clip',5),(12,'File',15);
INSERT INTO orders VALUES (10,1,1,3,'2024-01-01',0),(4,10,1,1,'2023-12-31',0),(5,3,9,2,'2024-02-05',1),(6,3,9,3,'2024-02-05',1),(8,3,8,7,'2024-02-06',0),(13,3,4,2,'2024-02-06',1),(9,7,1,3,'2024-03-02',1),(20,7,9,3,'2024-03-05',0),(21,10,12,4,'2024-12-31',1);
`;
export const relational = [
  schema + sample,
  schema + alternate,
  schema +
    `
INSERT INTO members VALUES (3,'Amy','Cebu',NULL),(2,'Amy','Cebu',3),(1,'Ali','Manila',3);
INSERT INTO products VALUES (7,'Amy',5),(2,'Pen',20);
INSERT INTO orders VALUES (9,1,7,3,'2024-02-01',1),(5,1,2,1,'2024-02-02',0),(4,1,7,2,'2024-02-04',1),(3,1,2,6,'2024-02-05',1),(2,2,2,1,'2024-02-04',0);
`,
  schema,
  schema +
    "INSERT INTO members VALUES(8,'Bea',NULL,NULL); INSERT INTO products VALUES(5,'Card',4);",
];
export const relationalExample = `members(id, name, city, mentor → members.id)
1 Ana Cebu NULL · 2 Ben Manila 1 · 3 Ari Cebu 1 · 4 Joy NULL 2
products(id, item, price)
1 Pen 5 · 2 Notebook 20 · 3 Tape 10 · 4 Bag 40
orders(id, buyer → members.id, product → products.id, qty, day, paid)
1 2 1 2 2024-02-01 1
2 1 2 1 2024-02-28 0
3 1 1 4 2024-02-29 1
4 3 3 1 2024-03-01 0
5 2 2 1 2024-03-01 1
Each order buys one product. Price is per unit. Paid is 1 for yes, 0 for no. Only city and mentor can be NULL. Dates use YYYY-MM-DD. Text is ASCII.`;
