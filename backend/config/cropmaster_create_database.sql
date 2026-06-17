
CREATE DATABASE IF NOT EXISTS cropmaster
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cropmaster;

SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- TABLE: person  (Superclass — EER Hierarchy)
-- ============================================================
CREATE TABLE IF NOT EXISTS person (
  personid    INT          AUTO_INCREMENT PRIMARY KEY,
  nic         VARCHAR(50)  UNIQUE NOT NULL,
  name        VARCHAR(100),
  age         INT,
  mobile      VARCHAR(20),
  password    VARCHAR(255),
  person_type VARCHAR(20)
  -- person_type values: 'farmer' | 'owner' | 'buyer'
);

-- ============================================================
-- TABLE: farmer  (Subclass of person)
-- ============================================================
CREATE TABLE IF NOT EXISTS farmer (
  farmerid  INT          AUTO_INCREMENT PRIMARY KEY,
  nic       VARCHAR(50)  UNIQUE NOT NULL,
  name      VARCHAR(100),
  age       INT,
  mobile    VARCHAR(20),
  password  VARCHAR(255),
  experince VARCHAR(255)
);

-- ============================================================
-- TABLE: owner  (Subclass of person)
-- ============================================================
CREATE TABLE IF NOT EXISTS owner (
  ownerid  INT         AUTO_INCREMENT PRIMARY KEY,
  nic      VARCHAR(50) UNIQUE NOT NULL,
  name     VARCHAR(100),
  age      INT,
  mobile   VARCHAR(20),
  password VARCHAR(255)
);

-- ============================================================
-- TABLE: buyer  (Subclass of person)
-- ============================================================
CREATE TABLE IF NOT EXISTS buyer (
  buyerid      INT         AUTO_INCREMENT PRIMARY KEY,
  nic          VARCHAR(50) UNIQUE NOT NULL,
  name         VARCHAR(100),
  age          INT,
  mobile       VARCHAR(20),
  password     VARCHAR(255)
);

-- ============================================================
-- TABLE: crop
-- ============================================================
CREATE TABLE IF NOT EXISTS crop (
  cropid  INT         AUTO_INCREMENT PRIMARY KEY,
  name    VARCHAR(100),
  variety VARCHAR(100)
);

-- ============================================================
-- TABLE: irrigation
-- ============================================================
CREATE TABLE IF NOT EXISTS irrigation (
  systemid      INT         AUTO_INCREMENT PRIMARY KEY,
  method        VARCHAR(100),
  delivery      VARCHAR(150),
  source        VARCHAR(100),
  maintainernic VARCHAR(50)
);

-- ============================================================
-- TABLE: harvest
-- ============================================================
CREATE TABLE IF NOT EXISTS harvest (
  methodid INT         AUTO_INCREMENT PRIMARY KEY,
  method   VARCHAR(100),
  time     VARCHAR(100),
  cost     VARCHAR(100)
);

-- ============================================================
-- TABLE: storage
-- ============================================================
CREATE TABLE IF NOT EXISTS storage (
  storageid   INT         AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100),
  location    VARCHAR(150),
  capacity    VARCHAR(50),
  humidity    VARCHAR(50),
  temperature VARCHAR(50)
);

-- ============================================================
-- TABLE: disease
-- ============================================================
CREATE TABLE IF NOT EXISTS disease (
  diseaseid    INT         AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(100),
  type         VARCHAR(100),
  transmission VARCHAR(150),
  symptom      VARCHAR(255)
);

-- ============================================================
-- TABLE: chemical
-- ============================================================
CREATE TABLE IF NOT EXISTS chemical (
  chemicalid   INT         AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(100),
  usage_info   VARCHAR(255),
  handling     VARCHAR(255),
  manufacturer VARCHAR(100),
  safety       VARCHAR(255),
  envir_impact VARCHAR(100)
);

-- ============================================================
-- TABLE: machinery
-- ============================================================
CREATE TABLE IF NOT EXISTS machinery (
  machineid    INT         AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(100),
  type         VARCHAR(100),
  cost         VARCHAR(50),
  envir_impact VARCHAR(100),
  safely       VARCHAR(255)
);

-- ============================================================
-- TABLE: farmland  (Core table — references almost everything)
-- ============================================================
CREATE TABLE IF NOT EXISTS farmland (
  farmlandid  INT         AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100),
  size        VARCHAR(50),
  location    VARCHAR(150),
  ownernic    VARCHAR(50),
  farmernic   VARCHAR(50),
  cropid      INT,
  irrigationid INT,
  harvestid   INT,
  storageid   INT
);

-- ============================================================
-- TABLE: soil  (1:1 with farmland)
-- ============================================================
CREATE TABLE IF NOT EXISTS soil (
  farmlandid  INT         PRIMARY KEY,
  temperature VARCHAR(50),
  ph          VARCHAR(20),
  structure   VARCHAR(100),
  nutrition   VARCHAR(100),
  waterholding VARCHAR(100)
);

-- ============================================================
-- TABLE: weather  (1:1 with farmland)
-- ============================================================
CREATE TABLE IF NOT EXISTS weather (
  farmlandid  INT        PRIMARY KEY,
  temperature VARCHAR(50),
  rainfall    VARCHAR(50),
  humidity    VARCHAR(50),
  windspeed   VARCHAR(50),
  radiation   VARCHAR(50)
);

-- ============================================================
-- TABLE: host_crop  (farmland <-> disease junction)
-- ============================================================
CREATE TABLE IF NOT EXISTS host_crop (
  hostcropid   INT         AUTO_INCREMENT PRIMARY KEY,
  farmlandid   INT,
  diseaseid    INT,
  disease_name VARCHAR(100),
  nic          VARCHAR(50),
  date         VARCHAR(50)
);

-- ============================================================
-- TABLE: chemicalusage  (farmland <-> chemical junction)
-- ============================================================
CREATE TABLE IF NOT EXISTS chemicalusage (
  chemicalusageid INT         AUTO_INCREMENT PRIMARY KEY,
  nic             VARCHAR(50),
  farmlandid      INT,
  chemicalid      INT,
  chemical_name   VARCHAR(100),
  date            VARCHAR(50)
);

-- ============================================================
-- TABLE: machineryusage  (farmland <-> machinery junction)
-- ============================================================
CREATE TABLE IF NOT EXISTS machineryusage (
  machineryusageid INT         AUTO_INCREMENT PRIMARY KEY,
  nic              VARCHAR(50),
  farmlandid       INT,
  machineryid      INT,
  machinery_name   VARCHAR(100),
  date             VARCHAR(50)
);

-- ============================================================
-- TABLE: marketlisting
-- ============================================================
CREATE TABLE IF NOT EXISTS marketlisting (
  listingid      INT          AUTO_INCREMENT PRIMARY KEY,
  farmlandid     INT,
  cropid         INT,
  crop_name      VARCHAR(100),
  farmernic      VARCHAR(50),
  quantity       DOUBLE,
  price_per_unit DOUBLE,
  status         VARCHAR(20),
  listing_date   VARCHAR(50)
  -- status values: 'Available' | 'Sold'
);

-- ============================================================
-- TABLE: transaction
-- ============================================================
CREATE TABLE IF NOT EXISTS `transaction` (
  txnid        INT         AUTO_INCREMENT PRIMARY KEY,
  listingid    INT,
  buyernic     VARCHAR(50),
  crop_name    VARCHAR(100),
  quantity     DOUBLE,
  total_amount DOUBLE,
  txn_date     VARCHAR(50)
);

SET FOREIGN_KEY_CHECKS = 1;


ALTER TABLE farmland
  ADD CONSTRAINT fk_fl_owner    FOREIGN KEY (ownernic)     REFERENCES owner(nic),
  ADD CONSTRAINT fk_fl_farmer   FOREIGN KEY (farmernic)    REFERENCES farmer(nic),
  ADD CONSTRAINT fk_fl_crop     FOREIGN KEY (cropid)       REFERENCES crop(cropid),
  ADD CONSTRAINT fk_fl_irr      FOREIGN KEY (irrigationid) REFERENCES irrigation(systemid),
  ADD CONSTRAINT fk_fl_harvest  FOREIGN KEY (harvestid)    REFERENCES harvest(methodid),
  ADD CONSTRAINT fk_fl_storage  FOREIGN KEY (storageid)    REFERENCES storage(storageid);

ALTER TABLE soil
  ADD CONSTRAINT fk_soil_fl FOREIGN KEY (farmlandid) REFERENCES farmland(farmlandid);

ALTER TABLE weather
  ADD CONSTRAINT fk_weather_fl FOREIGN KEY (farmlandid) REFERENCES farmland(farmlandid);

ALTER TABLE host_crop
  ADD CONSTRAINT fk_hc_fl      FOREIGN KEY (farmlandid) REFERENCES farmland(farmlandid),
  ADD CONSTRAINT fk_hc_disease FOREIGN KEY (diseaseid)  REFERENCES disease(diseaseid);

ALTER TABLE chemicalusage
  ADD CONSTRAINT fk_cu_fl   FOREIGN KEY (farmlandid)  REFERENCES farmland(farmlandid),
  ADD CONSTRAINT fk_cu_chem FOREIGN KEY (chemicalid)  REFERENCES chemical(chemicalid);

ALTER TABLE machineryusage
  ADD CONSTRAINT fk_mu_fl   FOREIGN KEY (farmlandid)  REFERENCES farmland(farmlandid),
  ADD CONSTRAINT fk_mu_mach FOREIGN KEY (machineryid) REFERENCES machinery(machineid);

ALTER TABLE marketlisting
  ADD CONSTRAINT fk_ml_fl     FOREIGN KEY (farmlandid) REFERENCES farmland(farmlandid),
  ADD CONSTRAINT fk_ml_crop   FOREIGN KEY (cropid)     REFERENCES crop(cropid);

ALTER TABLE `transaction`
  ADD CONSTRAINT fk_txn_listing FOREIGN KEY (listingid) REFERENCES marketlisting(listingid);