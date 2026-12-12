-- Creates the throwaway database used only by the test suite.
-- This runs once, the first time the postgres container initialises its data directory.
-- spotted_dev is created automatically by POSTGRES_DB; spotted_test is created here.
CREATE DATABASE spotted_test;