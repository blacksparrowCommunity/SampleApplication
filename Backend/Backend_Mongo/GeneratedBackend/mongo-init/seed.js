db = db.getSiblingDB("sampledb");
db.createCollection("nominees");
db.nominees.insertOne({ Prefix: "Dr", FirstName: "Alice", LastName: "Johnson", Mobile: "9999999999", NominationDate: new Date(), Status: "Active" });
db.createCollection("audits");
