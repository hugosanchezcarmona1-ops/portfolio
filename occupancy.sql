-- Minutes from midnight. One chair, one day. Clip bookings to opening hours.
WITH shifts(chair, opens, closes) AS (VALUES ('A',540,660), ('B',540,660)),
bookings(chair, starts, ends, state) AS (VALUES
  ('A',525,585,'confirmed'), ('A',550,560,'confirmed'),
  ('A',570,615,'confirmed'), ('A',630,690,'confirmed'),
  ('B',540,600,'cancelled')
),
clipped AS (
  SELECT DISTINCT chair, max(starts, opens) AS lo, min(ends, closes) AS hi
  FROM bookings JOIN shifts USING (chair)
  WHERE state='confirmed' AND starts < closes AND ends > opens AND starts < ends
),
edges AS (
  -- LAG(hi) would lose the outer interval after a nested booking.
  SELECT *, max(hi) OVER (PARTITION BY chair ORDER BY lo, hi
    ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS previous_end
  FROM clipped
),
busy AS (
  SELECT chair, sum(max(0, hi - max(lo, coalesce(previous_end, lo)))) AS minutes
  FROM edges GROUP BY chair
)
SELECT chair, coalesce(minutes,0) AS occupied, closes-opens-coalesce(minutes,0) AS free,
       round(100.0*coalesce(minutes,0)/(closes-opens),1) AS occupancy_pct
FROM shifts LEFT JOIN busy USING (chair) ORDER BY chair;
