-- AI-First CRM HCP Module - Database Schema
-- PostgreSQL Database Schema

-- Drop tables if they exist (for clean setup)
DROP TABLE IF EXISTS interaction_products CASCADE;
DROP TABLE IF EXISTS interactions CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS hcp CASCADE;
DROP TABLE IF EXISTS follow_ups CASCADE;

-- HCP (Healthcare Professional) Table
CREATE TABLE hcp (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    specialization VARCHAR(255),
    hospital VARCHAR(255),
    location VARCHAR(255),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products Table
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    product_name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Interactions Table
CREATE TABLE interactions (
    id SERIAL PRIMARY KEY,
    hcp_id INTEGER REFERENCES hcp(id) ON DELETE CASCADE,
    interaction_type VARCHAR(100) NOT NULL, -- 'meeting', 'call', 'email', 'video_call'
    summary TEXT,
    notes TEXT,
    sentiment VARCHAR(50), -- 'very_interested', 'interested', 'neutral', 'not_interested'
    interaction_date DATE NOT NULL,
    follow_up_date DATE,
    created_by VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Interaction Products (Many-to-Many Relationship)
CREATE TABLE interaction_products (
    id SERIAL PRIMARY KEY,
    interaction_id INTEGER REFERENCES interactions(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
    discussion_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Follow-ups Table
CREATE TABLE follow_ups (
    id SERIAL PRIMARY KEY,
    hcp_id INTEGER REFERENCES hcp(id) ON DELETE CASCADE,
    interaction_id INTEGER REFERENCES interactions(id) ON DELETE CASCADE,
    follow_up_date DATE NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'completed', 'cancelled'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert Sample Data

-- Sample HCPs
INSERT INTO hcp (name, specialization, hospital, location, contact_email, contact_phone) VALUES
('Dr. Sharma', 'Endocrinology', 'Apollo Hospital', 'Mumbai', 'dr.sharma@apollo.com', '+91-9876543210'),
('Dr. Patel', 'Cardiology', 'Fortis Hospital', 'Delhi', 'dr.patel@fortis.com', '+91-9876543211'),
('Dr. Rao', 'Oncology', 'AIIMS', 'New Delhi', 'dr.rao@aiims.edu', '+91-9876543212'),
('Dr. Mehta', 'Neurology', 'Max Hospital', 'Gurgaon', 'dr.mehta@max.com', '+91-9876543213'),
('Dr. Gupta', 'Dermatology', 'Medanta Hospital', 'Gurgaon', 'dr.gupta@medanta.com', '+91-9876543214');

-- Sample Products
INSERT INTO products (product_name, description, category) VALUES
('DiabetesCare Plus', 'Advanced diabetes management medication', 'Diabetes'),
('CardioShield', 'Cardiovascular protection drug', 'Cardiology'),
('OncoTarget', 'Targeted oncology therapy', 'Oncology'),
('NeuroBalance', 'Neurological disorder treatment', 'Neurology'),
('DermaClear', 'Dermatological treatment solution', 'Dermatology'),
('AntibioticPro', 'Broad-spectrum antibiotic', 'Infectious Disease');

-- Sample Interactions
INSERT INTO interactions (hcp_id, interaction_type, summary, notes, sentiment, interaction_date, follow_up_date, created_by) VALUES
(1, 'meeting', 'Discussed DiabetesCare Plus with Dr. Sharma', 'Dr. Sharma showed interest in our new diabetes drug. Requested clinical trial data.', 'interested', '2025-03-01', '2025-03-15', 'sales_rep_1'),
(2, 'call', 'Follow-up call with Dr. Patel about CardioShield', 'Dr. Patel wants to see more efficacy data. Scheduled next meeting.', 'interested', '2025-03-02', '2025-03-10', 'sales_rep_1'),
(3, 'meeting', 'OncoTarget presentation to Dr. Rao', 'Dr. Rao was very engaged. Asked about patient assistance programs.', 'very_interested', '2025-03-03', '2025-03-20', 'sales_rep_2'),
(4, 'email', 'Email exchange with Dr. Mehta', 'Dr. Mehta requested product brochure for NeuroBalance.', 'neutral', '2025-03-04', '2025-03-11', 'sales_rep_1'),
(5, 'video_call', 'Virtual meeting with Dr. Gupta', 'Discussed DermaClear applications. Dr. Gupta wants samples.', 'interested', '2025-03-05', '2025-03-12', 'sales_rep_2');

-- Sample Interaction Products
INSERT INTO interaction_products (interaction_id, product_id, discussion_notes) VALUES
(1, 1, 'Main discussion topic - diabetes management'),
(2, 2, 'Cardiovascular benefits discussed'),
(3, 3, 'Oncology treatment protocols'),
(4, 4, 'Neurological applications'),
(5, 5, 'Dermatological use cases');

-- Sample Follow-ups
INSERT INTO follow_ups (hcp_id, interaction_id, follow_up_date, description, status) VALUES
(1, 1, '2025-03-15', 'Send clinical trial data for DiabetesCare Plus', 'pending'),
(2, 2, '2025-03-10', 'Provide efficacy data for CardioShield', 'pending'),
(3, 3, '2025-03-20', 'Share patient assistance program details', 'pending');

-- Create indexes for better performance
CREATE INDEX idx_interactions_hcp_id ON interactions(hcp_id);
CREATE INDEX idx_interactions_date ON interactions(interaction_date);
CREATE INDEX idx_interaction_products_interaction_id ON interaction_products(interaction_id);
CREATE INDEX idx_follow_ups_hcp_id ON follow_ups(hcp_id);
CREATE INDEX idx_follow_ups_date ON follow_ups(follow_up_date);
