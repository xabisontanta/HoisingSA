-- Initialize Housing Listings Database
-- This script sets up the initial database configuration

-- Enable PostGIS extension for geospatial queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Enable UUID extension for generating UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom functions for common operations

-- Function to calculate distance between two points (in kilometers)
CREATE OR REPLACE FUNCTION calculate_distance(
    lat1 DOUBLE PRECISION,
    lng1 DOUBLE PRECISION,
    lat2 DOUBLE PRECISION,
    lng2 DOUBLE PRECISION
) RETURNS DOUBLE PRECISION AS $$
BEGIN
    RETURN (
        6371 * acos(
            cos(radians(lat1)) * 
            cos(radians(lat2)) * 
            cos(radians(lng2) - radians(lng1)) + 
            sin(radians(lat1)) * 
            sin(radians(lat2))
        )
    );
END;
$$ LANGUAGE plpgsql;

-- Function to update listing view count
CREATE OR REPLACE FUNCTION increment_view_count(listing_uuid UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE listings 
    SET view_count = view_count + 1,
        updated_at = NOW()
    WHERE id = listing_uuid;
END;
$$ LANGUAGE plpgsql;

-- Function to check if subscription is active
CREATE OR REPLACE FUNCTION is_subscription_active(landlord_uuid UUID)
RETURNS BOOLEAN AS $$
DECLARE
    active_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO active_count
    FROM subscriptions
    WHERE landlord_id = landlord_uuid
    AND status = 'ACTIVE'
    AND end_date > NOW();
    
    RETURN active_count > 0;
END;
$$ LANGUAGE plpgsql;

-- Function to get landlord's active listing count
CREATE OR REPLACE FUNCTION get_active_listing_count(landlord_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
    listing_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO listing_count
    FROM listings
    WHERE landlord_id = landlord_uuid
    AND status IN ('PUBLISHED', 'DRAFT')
    AND (expires_at IS NULL OR expires_at > NOW());
    
    RETURN listing_count;
END;
$$ LANGUAGE plpgsql;

-- Create indexes for better performance (these will be created by Prisma migrations)
-- But we can add some custom indexes here if needed

-- Composite index for location-based searches
-- CREATE INDEX IF NOT EXISTS idx_listings_location_type ON listings(lat, lng, listing_type) WHERE status = 'PUBLISHED';

-- Index for rent amount range queries
-- CREATE INDEX IF NOT EXISTS idx_listings_rent_range ON listings(rent_amount, currency) WHERE status = 'PUBLISHED';

-- Index for subscription expiry checks
-- CREATE INDEX IF NOT EXISTS idx_subscriptions_expiry ON subscriptions(end_date, status);

-- Create a view for active listings with landlord info
CREATE OR REPLACE VIEW active_listings_view AS
SELECT 
    l.id,
    l.title,
    l.description,
    l.listing_type,
    l.rent_amount,
    l.currency,
    l.deposit,
    l.address,
    l.city,
    l.province,
    l.postal_code,
    l.lat,
    l.lng,
    l.status,
    l.available_from,
    l.created_at,
    l.updated_at,
    l.view_count,
    ll.display_name as landlord_name,
    ll.phone as landlord_phone,
    ll.is_verified as landlord_verified,
    ll.rating as landlord_rating,
    ll.total_ratings as landlord_total_ratings
FROM listings l
JOIN landlords ll ON l.landlord_id = ll.id
WHERE l.status = 'PUBLISHED'
AND (l.expires_at IS NULL OR l.expires_at > NOW());

-- Create a view for subscription status
CREATE OR REPLACE VIEW subscription_status_view AS
SELECT 
    s.id,
    s.landlord_id,
    s.plan,
    s.status,
    s.start_date,
    s.end_date,
    s.max_listings,
    s.featured_listings,
    ll.display_name as landlord_name,
    ll.user_id,
    CASE 
        WHEN s.end_date > NOW() AND s.status = 'ACTIVE' THEN true
        ELSE false
    END as is_active,
    CASE 
        WHEN s.end_date <= NOW() + INTERVAL '7 days' AND s.status = 'ACTIVE' THEN true
        ELSE false
    END as expires_soon
FROM subscriptions s
JOIN landlords ll ON s.landlord_id = ll.id;

-- Grant necessary permissions
-- GRANT SELECT ON active_listings_view TO your_app_user;
-- GRANT SELECT ON subscription_status_view TO your_app_user;

-- Insert initial configuration data if needed
-- This could include default subscription plans, system settings, etc.

COMMENT ON DATABASE housing_listings IS 'South African Housing Listings Platform Database';

-- ----------------------------
-- Geo column and GiST index for listings (production performance)
-- ----------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='geo'
  ) THEN
    ALTER TABLE listings ADD COLUMN geo geography(Point, 4326);
    UPDATE listings SET geo = ST_SetSRID(ST_MakePoint(lng, lat),4326)::geography
      WHERE lat IS NOT NULL AND lng IS NOT NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_listings_geo_gist ON listings USING GIST (geo);

CREATE OR REPLACE FUNCTION set_listing_geo() RETURNS trigger AS $$
BEGIN
  IF NEW.lat IS NOT NULL AND NEW.lng IS NOT NULL THEN
    NEW.geo := ST_SetSRID(ST_MakePoint(NEW.lng, NEW.lat),4326)::geography;
  ELSE
    NEW.geo := NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_set_listing_geo ON listings;
CREATE TRIGGER trg_set_listing_geo BEFORE INSERT OR UPDATE OF lat, lng ON listings
FOR EACH ROW EXECUTE FUNCTION set_listing_geo();
