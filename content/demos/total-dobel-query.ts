export const totalDobelSql = `SELECT p.kota,
       SUM(o.total) AS penjualan,
       SUM(i.jumlah) AS gelas
FROM pesanan o
JOIN pelanggan p ON p.id = o.pelanggan_id
JOIN item_pesanan i ON i.pesanan_id = o.id
GROUP BY p.kota`;
