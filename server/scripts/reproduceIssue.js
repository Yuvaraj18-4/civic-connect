const API_URL = process.env.API_URL || 'http://localhost:5000/api/auth';

async function register(user) {
    const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user),
    });
    const data = await res.json();
    if (!res.ok) {
        const err = new Error(data.error || 'Request failed');
        err.data = data;
        throw err;
    }
    return data;
}

async function testSignup() {
    const timestamp = Date.now();
    const email = `test_${timestamp}@example.com`;

    const user1 = { name: 'Test User 1', email, password: 'password123', location: 'City 1' };
    const user2 = { name: 'Test User 2', email, password: 'password123', location: 'City 2' };
    const user3 = { name: 'Test User 3', email: email.toUpperCase(), password: 'password123', location: 'City 3' };
    const user4 = { name: 'Test User 4', email: `other_${timestamp}@example.com`, password: 'password123', location: 'City 4' };

    try {
        console.log('1. Registering User 1 (New Email):', user1.email);
        const res1 = await register(user1);
        console.log('User 1 Registered Successfully');
        if (res1.token) {
            console.log('Token received:', res1.token.substring(0, 20) + '...');
        } else {
            console.error('Token NOT received!');
        }
    } catch (error) {
        console.error('User 1 Failed:', error.data || error.message);
    }

    try {
        console.log('2. Registering User 2 (Same Email):', user2.email);
        await register(user2);
        console.log('User 2 Registered Successfully (Unexpected)');
    } catch (error) {
        console.log('User 2 Failed (Expected):', error.data || error.message);
    }

    try {
        console.log('3. Registering User 3 (Case Difference):', user3.email);
        await register(user3);
        console.log('User 3 Registered Successfully (Check if this is expected)');
    } catch (error) {
        console.log('User 3 Failed (Likely Case Insensitive):', error.data || error.message);
    }

    try {
        console.log('4. Registering User 4 (Different Email):', user4.email);
        await register(user4);
        console.log('User 4 Registered Successfully');
    } catch (error) {
        console.error('User 4 Failed:', error.data || error.message);
    }
}

testSignup();
