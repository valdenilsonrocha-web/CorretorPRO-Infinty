// Mock In-Memory Database para Testes Rápidos
// Use apenas para development local (testes sem MongoDB)

class MockDatabase {
  constructor() {
    this.users = [];
    this.clients = [];
    this.properties = [];
    this.id = 1;
  }

  // Users
  findUserByEmail(email) {
    return this.users.find(u => u.email === email.toLowerCase());
  }

  createUser(userData) {
    const user = {
      _id: String(this.id++),
      ...userData,
      email: userData.email.toLowerCase(),
      createdAt: new Date()
    };
    this.users.push(user);
    return user;
  }

  // Clients
  createClient(clientData) {
    const client = {
      _id: String(this.id++),
      ...clientData,
      createdAt: new Date()
    };
    this.clients.push(client);
    return client;
  }

  getClientsByUserId(userId) {
    return this.clients.filter(c => c.userId === userId);
  }

  // Properties
  createProperty(propertyData) {
    const property = {
      _id: String(this.id++),
      ...propertyData,
      createdAt: new Date()
    };
    this.properties.push(property);
    return property;
  }

  getPropertiesByUserId(userId) {
    return this.properties.filter(p => p.userId === userId);
  }

  // Clear (para testes)
  clear() {
    this.users = [];
    this.clients = [];
    this.properties = [];
    this.id = 1;
  }
}

module.exports = new MockDatabase();
