# 🧪 Complete RedyTable Backend Testing Guide

## 📋 Overview

This guide provides comprehensive testing instructions for the RedyTable backend API. The testing suite covers all endpoints, scenarios, and edge cases to ensure the system works correctly.

## 🚀 Quick Start

### 1. **Import Postman Collection**

- Download `RedyTable_Complete_Testing.postman_collection.json`
- Import into Postman
- Set up environment variables

### 2. **Environment Setup**

Create a Postman environment with these variables:

```json
{
  "baseUrl": "http://localhost:3000",
  "phoneNumber": "1234567890",
  "otp": "",
  "userId": "",
  "restaurantId": "",
  "itemId": "",
  "adminPhoneNumber": "9876543210",
  "adminOtp": "",
  "adminUserId": "",
  "jwtToken": ""
}
```

### 3. **Database Setup**

Ensure MongoDB is running and connected.

### 4. **Environment Variables**

Add to your `.env.local`:

```bash
MONGODB_URI=mongodb://localhost:27017/redytable
JWT_SECRET=your-super-secret-jwt-key
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
NODE_ENV=development
```

## 📊 Test Coverage

### ✅ **Authentication Flow** (6 endpoints)

- User signup with OTP generation
- OTP verification for signup
- Send login OTP
- Login with OTP verification
- Get current user
- Logout

### ✅ **Restaurant Management** (3 endpoints)

- Create restaurant with file uploads
- Get restaurant data
- Update restaurant details

### ✅ **Menu Item Management** (4 endpoints)

- Bulk create menu items
- Get restaurant items
- Update item details
- Toggle item availability

### ✅ **Admin Operations** (6 endpoints)

- Admin user creation
- Admin send login OTP
- Admin login
- Get pending restaurants
- Reject restaurant with reason
- Get rejected restaurants

### ✅ **Reapplication Flow** (3 endpoints)

- Check restaurant status
- Reapply after rejection
- Admin verify reapplication

### ✅ **Error Scenarios** (4 endpoints)

- Invalid OTP handling
- Missing file validation
- Admin access control
- Reapplication restrictions

## 🔄 **Complete Testing Workflow**

### **Phase 1: User Authentication**

1. **User Signup** → Creates user, generates OTP
2. **Verify OTP** → Completes registration, sets JWT cookies
3. **Send Login OTP** → Sends OTP for login
4. **Login (Verify OTP)** → Verifies OTP and logs in
5. **Get Current User** → Verify authentication
6. **Logout** → Clear session

### **Phase 2: Restaurant Creation**

1. **Create Restaurant** → Upload files, create pending restaurant
2. **Get Restaurant Data** → Verify creation
3. **Update Restaurant** → Modify details

### **Phase 3: Menu Management**

1. **Create Menu Items** → Bulk item creation
2. **Get Items** → Verify items
3. **Update Item** → Modify item details
4. **Toggle Availability** → Change item status

### **Phase 4: Admin Operations**

1. **Admin Signup** → Create admin user
2. **Admin Send Login OTP** → Send OTP for admin login
3. **Admin Login** → Authenticate admin
4. **Get Pending Restaurants** → View verification queue
5. **Reject Restaurant** → Reject with reason
6. **Get Rejected Restaurants** → View rejected list

### **Phase 5: Reapplication Flow**

1. **Check Status** → Verify rejection status
2. **Reapply** → Submit corrected details
3. **Admin Verify** → Approve reapplication

### **Phase 6: Error Testing**

1. **Invalid OTP** → Test error handling
2. **Missing Files** → Test validation
3. **Admin Access** → Test permissions
4. **Reapplication Rules** → Test restrictions

## 🎯 **Key Test Scenarios**

### **1. Complete User Journey**

```
Signup → Verify → Send Login OTP → Login → Create Restaurant → Add Items → Get Data
```

### **2. Admin Verification Flow**

```
Admin Signup → Admin Send OTP → Admin Login → View Pending → Reject → View Rejected → Verify Reapplication
```

### **3. Reapplication Process**

```
Restaurant Rejected → Check Status → Reapply → Admin Review → Verified
```

### **4. File Upload Testing**

```
Upload FSSAI → Upload PAN → Validate → Store in Cloudinary → Save URLs
```

### **5. Error Handling**

```
Invalid Data → Validation Errors → Proper Error Messages → Status Codes
```

## 📝 **Test Scripts Explained**

### **Authentication Tests**

```javascript
// Verify OTP extraction (only for signup, not login)
if (jsonData.data.otp) {
  pm.environment.set("otp", jsonData.data.otp);
}

// Extract JWT token from cookies
const cookies = pm.response.headers.get("Set-Cookie");
if (cookies) {
  const tokenMatch = cookies.match(/token=([^;]+)/);
  if (tokenMatch) {
    pm.environment.set("jwtToken", tokenMatch[1]);
  }
}

// Verify user authentication
pm.expect(jsonData.data.isAuthenticated).to.be.true;
```

### **Login OTP Security**

```javascript
// Login OTP is NOT returned in response for security
// Check server console logs for OTP in development mode
console.log(
  "OTP not returned in response for security. Check server console logs for OTP."
);
```

### **File Upload Tests**

```javascript
// Verify Cloudinary URLs
pm.expect(jsonData.data.fssaiPhotoSrc).to.include("cloudinary");
pm.expect(jsonData.data.panCardPhotoSrc).to.include("cloudinary");
```

### **Status Flow Tests**

```javascript
// Verify status transitions
pm.expect(jsonData.data.isVerified).to.equal("pending");
pm.expect(jsonData.data.rejectionReason).to.be.null;
```

### **Pagination Tests**

```javascript
// Verify pagination structure
pm.expect(jsonData.data.pagination).to.have.property("page");
pm.expect(jsonData.data.pagination).to.have.property("total");
```

## ⚠️ **Important Testing Notes**

### **1. Two-Step Login Process**

- **Step 1**: Send OTP (`/api/auth/send-login-otp`)
- **Step 2**: Verify OTP (`/api/auth/login`)
- Both steps are required for login

### **2. JWT Authorization**

- JWT tokens are automatically extracted from cookies
- Protected routes require authentication
- Tokens are stored in environment variables

### **3. File Uploads**

- Use real image files (JPG, PNG, WebP)
- Files must be under 5MB
- Files are uploaded to Cloudinary
- URLs are stored in database

### **4. Authentication**

- Cookies are automatically handled by Postman
- JWT tokens are set in cookies
- Session persists across requests

### **5. Admin Access**

- Admin users must be manually set in database
- Use MongoDB command: `db.users.updateOne({phoneNumber: "9876543210"}, {$set: {isAdmin: true}})`

### **6. Environment Variables**

- Variables are automatically extracted and set
- OTPs are captured from responses
- IDs are stored for subsequent requests
- JWT tokens are extracted from cookies

### **7. Error Scenarios**

- Test with invalid data
- Verify proper error messages
- Check status codes
- Validate error structure

## 🔧 **Troubleshooting**

### **Common Issues**

1. **File Upload Fails**

   - Check Cloudinary credentials
   - Verify file size < 5MB
   - Ensure file is image format

2. **Authentication Errors**

   - Check JWT_SECRET in environment
   - Verify cookies are being sent
   - Clear cookies and re-authenticate

3. **Admin Access Denied**

   - Manually set admin flag in database
   - Check admin authentication
   - Verify admin routes

4. **Database Connection**

   - Ensure MongoDB is running
   - Check connection string
   - Verify database exists

5. **Login OTP Issues**

   - Ensure user is verified
   - Check if user is blacklisted
   - Verify phone number format

6. **OTP for Testing**
   - Login OTPs are NOT returned in response for security
   - Check server console logs for OTP in development mode
   - Look for "🔐 Generated OTP:" in console output
   - Use the OTP from console logs for testing

### **Debug Steps**

1. **Check Console Logs**

   - All endpoints have detailed logging
   - Look for error messages
   - Verify data flow

2. **Verify Environment Variables**

   - Check all variables are set
   - Ensure correct values
   - Test variable extraction

3. **Test Individual Endpoints**

   - Run tests one by one
   - Check response structure
   - Verify data consistency

4. **Check JWT Token**
   - Verify token is extracted from cookies
   - Check token is stored in environment
   - Ensure token is sent with requests

## 📈 **Performance Testing**

### **Load Testing Scenarios**

1. **Multiple Users**: Test concurrent signups
2. **File Uploads**: Test multiple file uploads
3. **Bulk Operations**: Test item creation limits
4. **Pagination**: Test large dataset handling

### **Stress Testing**

1. **Large Files**: Test file size limits
2. **Invalid Data**: Test validation performance
3. **Database Queries**: Test query optimization
4. **Memory Usage**: Monitor resource consumption

## 🎉 **Success Criteria**

### **All Tests Pass**

- ✅ Status codes are correct
- ✅ Response structure is valid
- ✅ Data is properly stored
- ✅ Files are uploaded successfully
- ✅ Authentication works correctly
- ✅ Admin operations function
- ✅ Error handling is proper
- ✅ Reapplication flow works
- ✅ JWT tokens are properly managed

### **System Validation**

- ✅ Database integrity maintained
- ✅ File storage working
- ✅ Authentication secure
- ✅ Admin controls functional
- ✅ Business rules enforced
- ✅ Error messages clear
- ✅ Performance acceptable
- ✅ Two-step login working

## 📞 **Support**

If you encounter issues:

1. Check the console logs for detailed error messages
2. Verify all environment variables are set correctly
3. Ensure MongoDB and Cloudinary are properly configured
4. Test individual endpoints to isolate issues
5. Review the error scenarios in the collection
6. Check JWT token extraction and usage

---

**Happy Testing! 🚀**
