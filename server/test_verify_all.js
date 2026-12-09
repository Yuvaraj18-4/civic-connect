const { app, sequelize } = require('./index');
const http = require('http');

const PORT = 3999;
const BASE_URL = `http://localhost:${PORT}/api`;

async function runTests() {
    console.log('--- Starting Comprehensive Civic Connect Verification ---');

    await sequelize.sync();
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(`Test server running on port ${PORT}`);

    let citizenToken = '';
    let citizenId = null;
    let adminToken = '';
    let testIssueId = null;
    let testTopicId = null;
    let testEventId = null;
    let testNotificationId = null;

    const testEmail = `tester_${Date.now()}@CivicTest.com`;

    try {
        // 1. Auth: Citizen Registration
        console.log('\n[1] Testing Citizen Registration...');
        const regRes = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Jane Civic',
                email: testEmail,
                password: 'password123',
                location: 'North Ward'
            })
        });
        const regData = await regRes.json();
        if (regRes.status !== 201 || !regData.token) {
            throw new Error(`Registration failed: ${JSON.stringify(regData)}`);
        }
        citizenToken = regData.token;
        citizenId = regData.user.id;
        console.log(`✓ Citizen registered successfully (User ID: ${citizenId})`);

        // 2. Auth: Duplicate Registration Prevention
        console.log('\n[2] Testing Duplicate Registration Prevention...');
        const dupRes = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Jane Civic Duplicate',
                email: testEmail.toUpperCase(), // Test case insensitivity
                password: 'password123'
            })
        });
        if (dupRes.status !== 400) {
            throw new Error(`Expected 400 for duplicate email, got ${dupRes.status}`);
        }
        console.log('✓ Duplicate registration properly rejected (400)');

        // 3. Auth: Citizen Login (using lowercase email)
        console.log('\n[3] Testing Citizen Login...');
        const loginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: testEmail.toLowerCase(),
                password: 'password123'
            })
        });
        const loginData = await loginRes.json();
        if (loginRes.status !== 200 || !loginData.token) {
            throw new Error(`Citizen login failed: ${JSON.stringify(loginData)}`);
        }
        console.log('✓ Citizen login successful');

        // 4. Auth: Profile Update & GET /me
        console.log('\n[4] Testing Profile Update & GET /me...');
        const updateProfRes = await fetch(`${BASE_URL}/auth/profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${citizenToken}`
            },
            body: JSON.stringify({
                name: 'Jane Civic Updated',
                location: 'Central District'
            })
        });
        const updateProfData = await updateProfRes.json();
        if (updateProfRes.status !== 200 || updateProfData.name !== 'Jane Civic Updated') {
            throw new Error(`Profile update failed: ${JSON.stringify(updateProfData)}`);
        }

        const meRes = await fetch(`${BASE_URL}/auth/me`, {
            headers: { 'Authorization': `Bearer ${citizenToken}` }
        });
        const meData = await meRes.json();
        if (meRes.status !== 200 || meData.location !== 'Central District') {
            throw new Error(`GET /me failed: ${JSON.stringify(meData)}`);
        }
        console.log('✓ Profile updated and verified via GET /me');

        // 5. Auth: Admin Login
        console.log('\n[5] Testing Admin Login...');
        const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'admin@civic.com',
                password: 'admin123'
            })
        });
        const adminLoginData = await adminLoginRes.json();
        if (adminLoginRes.status !== 200 || adminLoginData.user.role !== 'Admin') {
            throw new Error(`Admin login failed: ${JSON.stringify(adminLoginData)}`);
        }
        adminToken = adminLoginData.token;
        console.log('✓ Admin login successful with Admin role');

        // 6. Issues: Report New Issue
        console.log('\n[6] Testing Issue Reporting...');
        const newIssueRes = await fetch(`${BASE_URL}/issues`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${citizenToken}`
            },
            body: JSON.stringify({
                title: 'Dangerous Pothole on Main St',
                description: 'Large pothole causing vehicle damage near junction',
                category: 'Roads & Infrastructure',
                location: 'Main St & 4th Ave',
                priority: 'High'
            })
        });
        const newIssueData = await newIssueRes.json();
        if (newIssueRes.status !== 201 || !newIssueData.id) {
            throw new Error(`Issue creation failed: ${JSON.stringify(newIssueData)}`);
        }
        testIssueId = newIssueData.id;
        console.log(`✓ Issue created successfully (Issue ID: ${testIssueId})`);

        // 7. Issues: Add Issue Comment
        console.log('\n[7] Testing Adding Issue Comment...');
        const issueCommentRes = await fetch(`${BASE_URL}/issues/${testIssueId}/comments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${citizenToken}`
            },
            body: JSON.stringify({
                content: 'Witnessed two cyclists nearly crash here today. Please prioritize!'
            })
        });
        const issueCommentData = await issueCommentRes.json();
        if (issueCommentRes.status !== 201 || !issueCommentData.id) {
            throw new Error(`Issue comment failed: ${JSON.stringify(issueCommentData)}`);
        }
        console.log('✓ Comment posted on issue successfully');

        // 8. Issues: Get Issue Details with Comments
        console.log('\n[8] Testing GET /issues/:id...');
        const issueDetailsRes = await fetch(`${BASE_URL}/issues/${testIssueId}`);
        const issueDetails = await issueDetailsRes.json();
        if (issueDetailsRes.status !== 200 || !issueDetails.Comments || issueDetails.Comments.length === 0) {
            throw new Error(`GET /issues/:id failed: ${JSON.stringify(issueDetails)}`);
        }
        console.log(`✓ Issue details loaded with ${issueDetails.Comments.length} comment(s)`);

        // 9. Issues: Filter by created_by
        console.log('\n[9] Testing GET /issues?created_by=...');
        const myIssuesRes = await fetch(`${BASE_URL}/issues?created_by=${citizenId}`);
        const myIssues = await myIssuesRes.json();
        if (!Array.isArray(myIssues) || myIssues.length === 0 || myIssues[0].id !== testIssueId) {
            throw new Error(`Filter by created_by failed: ${JSON.stringify(myIssues)}`);
        }
        console.log(`✓ User-specific issues filter returned ${myIssues.length} issue(s)`);

        // 10. Admin: Update Issue Status (triggers notification)
        console.log('\n[10] Testing Admin Update Status...');
        const statusUpdateRes = await fetch(`${BASE_URL}/admin/issues/${testIssueId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({ status: 'In Progress' })
        });
        const statusUpdateData = await statusUpdateRes.json();
        if (statusUpdateRes.status !== 200 || statusUpdateData.status !== 'In Progress') {
            throw new Error(`Admin status update failed: ${JSON.stringify(statusUpdateData)}`);
        }
        console.log('✓ Issue status updated to "In Progress" by Admin');

        // 11. Admin: Assign Department
        console.log('\n[11] Testing Admin Assign Department...');
        const deptUpdateRes = await fetch(`${BASE_URL}/admin/issues/${testIssueId}/department`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({ department: 'Roads & Transport' })
        });
        const deptUpdateData = await deptUpdateRes.json();
        if (deptUpdateRes.status !== 200 || deptUpdateData.department !== 'Roads & Transport') {
            throw new Error(`Department assignment failed: ${JSON.stringify(deptUpdateData)}`);
        }
        console.log('✓ Department assigned to "Roads & Transport"');

        // 12. Notifications: Citizen Receives Notification
        console.log('\n[12] Testing Notifications for Citizen...');
        const notifRes = await fetch(`${BASE_URL}/notifications`, {
            headers: { 'Authorization': `Bearer ${citizenToken}` }
        });
        const notifData = await notifRes.json();
        if (notifRes.status !== 200 || !notifData.notifications || notifData.notifications.length === 0) {
            throw new Error(`Expected notifications for citizen, got: ${JSON.stringify(notifData)}`);
        }
        testNotificationId = notifData.notifications[0].id;
        console.log(`✓ Citizen received notification: "${notifData.notifications[0].message}" (Unread: ${notifData.unreadCount})`);

        // 13. Notifications: Mark as Read & Mark All as Read
        console.log('\n[13] Testing Mark Notification as Read...');
        const markReadRes = await fetch(`${BASE_URL}/notifications/${testNotificationId}/read`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${citizenToken}` }
        });
        if (markReadRes.status !== 200) {
            throw new Error(`Mark notification read failed: ${markReadRes.status}`);
        }
        const markAllRes = await fetch(`${BASE_URL}/notifications/read-all`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${citizenToken}` }
        });
        if (markAllRes.status !== 200) {
            throw new Error(`Mark all notifications read failed: ${markAllRes.status}`);
        }
        console.log('✓ Notifications marked as read successfully');

        // 14. Forum: Create Topic
        console.log('\n[14] Testing Forum Topic Creation...');
        const topicRes = await fetch(`${BASE_URL}/forum/topics`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${citizenToken}`
            },
            body: JSON.stringify({
                title: 'Community Garden Initiative in North Park',
                content: 'Looking for volunteers to build raised beds next Saturday!'
            })
        });
        const topicData = await topicRes.json();
        if (topicRes.status !== 201 || !topicData.id) {
            throw new Error(`Topic creation failed: ${JSON.stringify(topicData)}`);
        }
        testTopicId = topicData.id;
        console.log(`✓ Forum topic created (Topic ID: ${testTopicId})`);

        // 15. Forum: Upvote Topic
        console.log('\n[15] Testing Forum Topic Upvote...');
        const upvoteRes = await fetch(`${BASE_URL}/forum/topics/${testTopicId}/upvote`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${citizenToken}` }
        });
        const upvoteData = await upvoteRes.json();
        if (upvoteRes.status !== 200 || upvoteData.upvotes !== 1) {
            throw new Error(`Topic upvote failed: ${JSON.stringify(upvoteData)}`);
        }
        console.log(`✓ Forum topic upvoted (Upvotes: ${upvoteData.upvotes})`);

        // 16. Forum: Add Comment to Topic
        console.log('\n[16] Testing Forum Topic Comment...');
        const forumCommentRes = await fetch(`${BASE_URL}/forum/topics/${testTopicId}/comments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${citizenToken}`
            },
            body: JSON.stringify({
                content: 'Count me in! I can bring gardening tools.'
            })
        });
        const forumCommentData = await forumCommentRes.json();
        if (forumCommentRes.status !== 201 || !forumCommentData.id) {
            throw new Error(`Forum comment failed: ${JSON.stringify(forumCommentData)}`);
        }
        console.log('✓ Comment added to forum topic');

        // 17. Events: Create Event (Verify RBAC: Citizen gets 403, Admin succeeds)
        console.log('\n[17] Testing Event Creation (RBAC)...');
        const citizenEventRes = await fetch(`${BASE_URL}/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${citizenToken}`
            },
            body: JSON.stringify({
                title: 'Citizen Event Attempt',
                description: 'Should fail with 403',
                date: new Date().toISOString()
            })
        });
        if (citizenEventRes.status !== 403) {
            throw new Error(`Expected 403 for citizen creating event, got ${citizenEventRes.status}`);
        }
        console.log('✓ Citizen event creation blocked with 403 Forbidden (RBAC enforced)');

        const eventRes = await fetch(`${BASE_URL}/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                title: 'Annual Neighborhood Clean-Up Day',
                description: 'Join neighbors to pick up litter and plant trees.',
                date: new Date(Date.now() + 86400000 * 7).toISOString(),
                location: 'City Square',
                venue: 'City Square'
            })
        });
        const eventData = await eventRes.json();
        if (eventRes.status !== 201 || !eventData.id) {
            throw new Error(`Event creation failed: ${JSON.stringify(eventData)}`);
        }
        testEventId = eventData.id;
        console.log(`✓ Admin created official event (Event ID: ${testEventId})`);

        // 18. Events: RSVP Interested
        console.log('\n[18] Testing Event RSVP Interested...');
        const rsvpRes = await fetch(`${BASE_URL}/events/${testEventId}/interested`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${citizenToken}` }
        });
        const rsvpData = await rsvpRes.json();
        if (rsvpRes.status !== 200 || rsvpData.interested_count < 1) {
            throw new Error(`Event RSVP failed: ${JSON.stringify(rsvpData)}`);
        }
        console.log(`✓ Event RSVP registered (Interested count: ${rsvpData.interested_count})`);

        // 19. Admin: Analytics
        console.log('\n[19] Testing Admin Analytics...');
        const analyticsRes = await fetch(`${BASE_URL}/admin/analytics`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const analyticsData = await analyticsRes.json();
        if (analyticsRes.status !== 200 || typeof analyticsData.totalIssues !== 'number' || typeof analyticsData.totalCitizens !== 'number') {
            throw new Error(`Admin analytics failed: ${JSON.stringify(analyticsData)}`);
        }
        console.log(`✓ Admin analytics verified: ${analyticsData.totalIssues} total issues, ${analyticsData.totalCitizens} citizens, ${analyticsData.resolvedIssues} resolved`);

        console.log('\n======================================================');
        console.log('🎉 ALL 19 END-TO-END FUNCTIONALITY TESTS PASSED SUCCESSFULLY!');
        console.log('======================================================\n');
    } catch (err) {
        console.error('\n❌ TEST VERIFICATION FAILED:', err.message);
        process.exitCode = 1;
    } finally {
        server.close();
    }
}

runTests();
