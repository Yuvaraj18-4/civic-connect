const API_URL = process.env.API_URL || 'http://localhost:5000/api/auth';

async function testForgotPassword() {
    try {
        const res = await fetch(`${API_URL}/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'lcartoon510@gmail.com' }),
        });
        const data = await res.json();
        if (!res.ok) {
            console.error('Error:', data);
            return;
        }
        console.log('Response:', data);
    } catch (error) {
        console.error('Error:', error.message);
    }
}

testForgotPassword();
