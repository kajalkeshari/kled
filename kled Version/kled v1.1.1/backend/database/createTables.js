const db = require("./db.js");

db.run("PRAGMA foreign_keys = ON;");

// Tables structure definition
const createTables = () => {
  db.serialize(() => {
    // Enable foreign key support
    db.run(`PRAGMA foreign_keys = ON;`);

    // Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        number TEXT NOT NULL,
        password TEXT NOT NULL,
        status TEXT DEFAULT 'active',
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        role TEXT NOT NULL CHECK(role IN ('admin', 'user', 'superadmin')) DEFAULT 'user',
        permissions TEXT,
         resetToken TEXT,
    tokenExpire INTEGER
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

  

    // Sites table
    db.run(`
      CREATE TABLE IF NOT EXISTS sites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        site_name TEXT NOT NULL,
        location TEXT NOT NULL,
        address TEXT NOT NULL,
  
        
        campus_zone TEXT,
        building TEXT,
        floor TEXT,
        room TEXT,
        status TEXT CHECK(status IN ('active', 'inactive')) DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Licenses table
    db.run(`
      CREATE TABLE IF NOT EXISTS licenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    activation_date DATETIME NOT NULL,
    expiry_date DATETIME NOT NULL,
    status TEXT CHECK(status IN ('active', 'inactive', 'expired')) DEFAULT 'active',
    device_bound TEXT,
    additional_info TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    user_id INTEGER,
    sensor_id INTEGER,
    start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_date TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(sensor_id) REFERENCES sensors(id)
);

    `);

    // Support Requests table
    db.run(`
    CREATE TABLE  IF NOT EXISTS parameters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

    `);

    db.run(`
   CREATE TABLE  IF NOT EXISTS parameter_sensor (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sensor_id INTEGER NOT NULL,
    parameter_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
 
    FOREIGN KEY (sensor_id) REFERENCES sensors(id),
    FOREIGN KEY (parameter_id) REFERENCES parameters(id)
);


    `);

    db.run(`
   CREATE TABLE IF NOT EXISTS  sensor_data (
    data_id INTEGER PRIMARY KEY AUTOINCREMENT,
    sensor_id INTEGER NOT NULL,
    parameter_id INTEGER NOT NULL,
    value REAL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sensor_id) REFERENCES sensors(device_id),
    FOREIGN KEY (parameter_id) REFERENCES parameters(parameter_id)
);



    `);

    db.run(`
    CREATE TABLE IF NOT EXISTS allsensordata (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sensor_id INTEGER NOT NULL,
    sensor_name TEXT,
    raw_payload TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sensor_id) REFERENCES sensors(id)
  );
    `);
    






    // Support Requests table
    db.run(`
      CREATE TABLE IF NOT EXISTS support_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    db.run(`
      CREATE TABLE IF NOT EXISTS responses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        support_request_id INTEGER NOT NULL,
        response TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (support_request_id) REFERENCES support_requests(id)
      );
    `);

    // Plans table
    db.run(`
      CREATE TABLE IF NOT EXISTS plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,           -- Unique ID for each plan
    plan_name TEXT NOT NULL,                        -- Name of the subscription plan
    description TEXT,                               -- Detailed description of the plan
    price REAL NOT NULL,                            -- Price of the plan
    duration INTEGER NOT NULL,                      -- Duration of the plan in days (e.g., 30, 90, 365)
    features TEXT CHECK(json_valid(features)),      -- Features in JSON array format (e.g., '["feature1", "feature2"]')
    sensor_limit INTEGER,                           -- Maximum number of sensors allowed in the plan
    is_active INTEGER DEFAULT 1,                    -- Status of the plan (1 for active, 0 for inactive)
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,      -- When the plan was created
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

    `);

    // Subscriptions table
    db.run(`
    CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    user_name TEXT,
    plan_id INTEGER NOT NULL,
    plan_name TEXT,
    price INTEGER ,              
    features TEXT ,           
    cancellation_date TEXT,     
    request_date TEXT DEFAULT CURRENT_TIMESTAMP,   
    status TEXT CHECK(status IN ('pending', 'approved', 'rejected', 'cancelled', 'expired')),
    system_id TEXT
    admin_comments TEXT,       
    approved_date DATETIME DEFAULT CURRENT_TIMESTAMP,        
    subscription_start DATE NOT NULL,  
    subscription_end DATE NOT NULL,    

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,  
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP, 
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (plan_id) REFERENCES plans(id)
);

    `);

    // Sensors table
    db.run(`
   CREATE TABLE IF NOT EXISTS sensors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id TEXT,
    sensor_name TEXT ,  -- Added sensor_name column
    model_id TEXT,
    user_id INTEGER,
    site_id INTEGER,
   
    status TEXT NOT NULL DEFAULT 'active',
    last_checked DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (site_id) REFERENCES sites(id)
);




    `);
    // gateway table
    db.run(`
  CREATE TABLE IF NOT EXISTS gateways (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    gateway_id TEXT NOT NULL UNIQUE,
    gateway_name TEXT NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TEXT DEFAULT (CURRENT_TIMESTAMP)
);



    `);

    // Sensor Data table
    db.run(`
CREATE TABLE IF NOT EXISTS sensor_data_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    deviceName TEXT,  
    battery REAL,
    co2 REAL,
    data TEXT,
    devEUI TEXT,
    humidity REAL,
    light_level REAL,
    pir TEXT,
    pressure REAL,
    rssi REAL,
    snr REAL,
    temperature REAL,
    tvoc REAL,
    o3 REAL,                -- New column for O₃
    pm10 REAL,              -- New column for PM10
    pm2_5 REAL,             -- New column for PM2.5
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    value TEXT,
    assignedUser INTEGER, 
    FOREIGN KEY (assignedUser) REFERENCES users(id) ON DELETE SET NULL
);






    `);


    db.run(`
   CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sensor_id INTEGER,
    user_id INTEGER,               -- Foreign key to the users table
    sensor_name TEXT NOT NULL,     -- Name of the sensor
    type TEXT NOT NULL,            -- Type of alert (e.g., temperature, pressure)
    value REAL NOT NULL,           -- Alert value
    threshold_value REAL , -- Threshold that triggered the alert
    message TEXT NOT NULL,
    status TEXT CHECK(status IN ('active', 'inactive')) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,  -- Alert timestamp
    visualAlarm BOOLEAN DEFAULT false,  -- Whether visual alarm is triggered
    audioAlarm BOOLEAN DEFAULT false,   -- Whether audio alarm is triggered
    emailNotification BOOLEAN DEFAULT false, -- Whether email notification is enabled
    smsNotification BOOLEAN DEFAULT false,   -- Whether SMS notification is enabled
    escalationRule TEXT DEFAULT '',      -- Escalation rule description
    FOREIGN KEY(sensor_id) REFERENCES sensors(id),
    FOREIGN KEY(user_id) REFERENCES users(id) -- Assumes there is a 'users' table with 'id' as the primary key
);


    `);


    db.run(`
  CREATE TABLE IF NOT EXISTS mqtt_config (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    broker_url TEXT NOT NULL,
    port INTEGER NOT NULL,
    username TEXT,
    password TEXT,
    new_topic TEXT,  -- This will store the topic as a string
    is_connected BOOLEAN DEFAULT FALSE,  -- Boolean for connection state
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


    `);


  
    


    db.run(
      `CREATE TABLE IF NOT EXISTS allowed_ips (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ip_address TEXT UNIQUE
      );`
    );

    db.run(
      ` CREATE TABLE IF NOT EXISTS sensor_alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT NOT NULL,
  sensor_name TEXT NOT NULL,
  parameter TEXT NOT NULL,
  number TEXT NOT NULL,
  email TEXT,
  min_value REAL,
  max_value REAL,
   is_alert_type_email BOOLEAN DEFAULT false,
    is_alert_type_sms BOOLEAN DEFAULT false,
    interval INTEGER DEFAULT 300, -- Interval in second for the alert to be sent again
  is_enabled BOOLEAN NOT NULL,       -- ✅ Switch flag: 1 = ON, 0 = OFF
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);



  `
    );


    db.run(
      `
      CREATE TABLE IF NOT EXISTS sensor_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    devEUI TEXT NOT NULL,
    deviceName TEXT NOT NULL,
    co2 INTEGER,
    humidity INTEGER,
    light_level INTEGER,
    pir INTEGER,
    pressure REAL,
    temperature REAL,
    tvoc INTEGER,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

      `
    );

    db.run(`CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reportType TEXT,
    sensorId INTEGER,
    startDate DATE,
    endDate DATE,
    startTime TIME,
    endTime TIME,
    value REAL,
    status TEXT,
    createdTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedTime DATETIME DEFAULT CURRENT_TIMESTAMP ,
    FOREIGN KEY(sensorId) REFERENCES sensors(id)
);

`);
    
    db.run(`
   CREATE TABLE IF NOT EXISTS widgets (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  type TEXT NOT NULL,              -- 'value-display', 'text', 'graph-display'
  graphType TEXT,                  -- Optional: 'line', 'bar', etc.
  sensorId TEXT,                   -- FK to sensor table
  selectedParameters TEXT,        -- Comma-separated parameters
  color TEXT,                      -- Graph color
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP
);

`);
    






    console.log("All tables created/altered successfully!");
  });
};

// Call the function to create tables
createTables();

module.exports = createTables;
