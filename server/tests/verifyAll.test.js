const { app, sequelize } = require('../src/index');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3999;
const ROOT_URL = `http://localhost:${PORT}`;
const BASE_URL = `${ROOT_URL}/api`;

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
    const uploadedTestFiles = [];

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

        // 15. Forum: Upvote Topic (and verify per-user toggle prevents repeat inflation)
        console.log('\n[15] Testing Forum Topic Upvote Toggle...');
        const upvoteRes = await fetch(`${BASE_URL}/forum/topics/${testTopicId}/upvote`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${citizenToken}` }
        });
        const upvoteData = await upvoteRes.json();
        if (upvoteRes.status !== 200 || upvoteData.upvotes !== 1 || upvoteData.upvoted !== true) {
            throw new Error(`Topic upvote failed: ${JSON.stringify(upvoteData)}`);
        }
        const unvoteRes = await fetch(`${BASE_URL}/forum/topics/${testTopicId}/upvote`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${citizenToken}` }
        });
        const unvoteData = await unvoteRes.json();
        if (unvoteRes.status !== 200 || unvoteData.upvotes !== 0 || unvoteData.upvoted !== false) {
            throw new Error(`Topic unvote toggle failed: ${JSON.stringify(unvoteData)}`);
        }
        // Re-upvote so final state has 1 upvote
        const reUpvoteRes = await fetch(`${BASE_URL}/forum/topics/${testTopicId}/upvote`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${citizenToken}` }
        });
        const reUpvoteData = await reUpvoteRes.json();
        if (reUpvoteRes.status !== 200 || reUpvoteData.upvotes !== 1) {
            throw new Error(`Topic re-upvote failed: ${JSON.stringify(reUpvoteData)}`);
        }
        console.log(`✓ Forum topic upvote toggles 0 ↔ 1 per user (Upvotes: ${reUpvoteData.upvotes})`);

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

        // 18. Events: RSVP Interested (and verify per-user toggle prevents repeat inflation)
        console.log('\n[18] Testing Event RSVP Interested Toggle...');
        const rsvpRes = await fetch(`${BASE_URL}/events/${testEventId}/interested`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${citizenToken}` }
        });
        const rsvpData = await rsvpRes.json();
        if (rsvpRes.status !== 200 || rsvpData.interested_count !== 1 || rsvpData.interested !== true) {
            throw new Error(`Event RSVP failed: ${JSON.stringify(rsvpData)}`);
        }
        const cancelRsvpRes = await fetch(`${BASE_URL}/events/${testEventId}/interested`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${citizenToken}` }
        });
        const cancelRsvpData = await cancelRsvpRes.json();
        if (cancelRsvpRes.status !== 200 || cancelRsvpData.interested_count !== 0 || cancelRsvpData.interested !== false) {
            throw new Error(`Event RSVP toggle failed: ${JSON.stringify(cancelRsvpData)}`);
        }
        const reRsvpRes = await fetch(`${BASE_URL}/events/${testEventId}/interested`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${citizenToken}` }
        });
        const reRsvpData = await reRsvpRes.json();
        if (reRsvpRes.status !== 200 || reRsvpData.interested_count !== 1) {
            throw new Error(`Event re-RSVP failed: ${JSON.stringify(reRsvpData)}`);
        }
        console.log(`✓ Event RSVP toggles 0 ↔ 1 per user (Interested count: ${reRsvpData.interested_count})`);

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

        // 20. Auth: Forgot & Reset Password Flow
        console.log('\n[20] Testing Forgot & Reset Password Flow...');
        const forgotRes = await fetch(`${BASE_URL}/auth/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: testEmail })
        });
        const forgotData = await forgotRes.json();
        if (forgotRes.status !== 200 || !forgotData.token || forgotData.token.length < 32) {
            throw new Error(`Forgot password failed: ${JSON.stringify(forgotData)}`);
        }
        const resetRes = await fetch(`${BASE_URL}/auth/reset-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: forgotData.token, newPassword: 'newpassword123' })
        });
        if (resetRes.status !== 200) {
            throw new Error(`Reset password failed: ${resetRes.status}`);
        }
        const newLoginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: testEmail, password: 'newpassword123' })
        });
        if (newLoginRes.status !== 200) {
            throw new Error(`Login after password reset failed: ${newLoginRes.status}`);
        }
        console.log('✓ Forgot & reset password flow succeeded with cryptographic token');

        // 21. Validation: Reject invalid/whitespace registration & issue payloads
        console.log('\n[21] Testing Input Validation Guards...');
        const badEmailRes = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Bad', email: 'not-an-email', password: 'password123' })
        });
        const shortPwRes = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Bad', email: 'valid@example.com', password: '123' })
        });
        const wsIssueRes = await fetch(`${BASE_URL}/issues`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${citizenToken}` },
            body: JSON.stringify({ title: '   ', category: 'Road', description: '   ' })
        });
        const badCatRes = await fetch(`${BASE_URL}/issues`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${citizenToken}` },
            body: JSON.stringify({ title: 'Valid Title', category: 'InvalidCategory', description: 'Valid desc' })
        });
        if (badEmailRes.status !== 400 || shortPwRes.status !== 400 || wsIssueRes.status !== 400 || badCatRes.status !== 400) {
            throw new Error(`Expected 400 on invalid payloads, got ${badEmailRes.status}/${shortPwRes.status}/${wsIssueRes.status}/${badCatRes.status}`);
        }
        console.log('✓ Invalid email, short password, whitespace issue, and invalid category rejected (400)');

        // 22. Admin Validation: Reject invalid status & empty department
        console.log('\n[22] Testing Admin Validation Guards...');
        const badStatusRes = await fetch(`${BASE_URL}/admin/issues/${testIssueId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
            body: JSON.stringify({ status: 'HACKED' })
        });
        const emptyDeptRes = await fetch(`${BASE_URL}/admin/issues/${testIssueId}/department`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
            body: JSON.stringify({ department: '   ' })
        });
        if (badStatusRes.status !== 400 || emptyDeptRes.status !== 400) {
            throw new Error(`Expected 400 for invalid status/dept, got ${badStatusRes.status}/${emptyDeptRes.status}`);
        }
        console.log('✓ Invalid admin status and empty department rejected (400)');

        // 23. Upload Security: Reject HTML upload, accept PNG & serve with nosniff
        console.log('\n[23] Testing File Upload Filtering & Serving...');
        const badFd = new FormData();
        badFd.append('title', 'Unsafe Upload');
        badFd.append('category', 'Other');
        badFd.append('description', 'Should fail');
        badFd.append('image', new Blob(['<script>alert(1)</script>'], { type: 'text/html' }), 'evil.html');
        const badUploadRes = await fetch(`${BASE_URL}/issues`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${citizenToken}` },
            body: badFd
        });
        if (badUploadRes.status !== 400) {
            throw new Error(`Expected 400 for unsafe HTML upload, got ${badUploadRes.status}`);
        }

        const goodFd = new FormData();
        goodFd.append('title', 'Photo Issue');
        goodFd.append('category', 'Water');
        goodFd.append('description', 'Valid PNG upload test');
        goodFd.append('image', new Blob([Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])], { type: 'image/png' }), 'test.png');
        const goodUploadRes = await fetch(`${BASE_URL}/issues`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${citizenToken}` },
            body: goodFd
        });
        const goodUploadData = await goodUploadRes.json();
        if (goodUploadRes.status !== 201 || !goodUploadData.image) {
            throw new Error(`Valid PNG upload failed: ${JSON.stringify(goodUploadData)}`);
        }
        uploadedTestFiles.push(path.resolve(__dirname, '..', goodUploadData.image.replace(/^\//, '')));
        const servedImgRes = await fetch(`${ROOT_URL}${goodUploadData.image}`);
        if (servedImgRes.status !== 200 || servedImgRes.headers.get('x-content-type-options') !== 'nosniff') {
            throw new Error(`Expected 200 + nosniff for uploaded PNG, got ${servedImgRes.status}`);
        }
        console.log('✓ Unsafe HTML upload blocked (400) and valid PNG served with nosniff');

        // 24. Auth & Error Responses: 401 unauthenticated, 400 malformed JSON, 404 unknown API route
        console.log('\n[24] Testing Auth Guards & JSON Error Responses...');
        const unauthMe = await fetch(`${BASE_URL}/auth/me`);
        const unauthAdmin = await fetch(`${BASE_URL}/admin/analytics`);
        const badJsonRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: '{invalid'
        });
        const notFoundRouteRes = await fetch(`${BASE_URL}/unknown-endpoint`);
        const notFoundJson = await notFoundRouteRes.json();
        if (unauthMe.status !== 401 || unauthAdmin.status !== 401 || badJsonRes.status !== 400 || notFoundRouteRes.status !== 404 || !notFoundJson.error) {
            throw new Error(`Unexpected auth/error status: ${unauthMe.status}/${unauthAdmin.status}/${badJsonRes.status}/${notFoundRouteRes.status}`);
        }
        console.log('✓ Auth 401 guards, malformed JSON 400, and API 404 JSON verified');

        console.log('\n======================================================');
        console.log('🎉 ALL 24 END-TO-END FUNCTIONALITY & SECURITY TESTS PASSED!');
        console.log('======================================================\n');
    } catch (err) {
        console.error('\n❌ TEST VERIFICATION FAILED:', err.message);
        process.exitCode = 1;
    } finally {
        for (const f of uploadedTestFiles) {
            if (fs.existsSync(f)) {
                fs.unlinkSync(f);
            }
        }
        server.close();
    }
}

runTests();
