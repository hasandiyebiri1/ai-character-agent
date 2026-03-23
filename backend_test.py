import requests
import sys
import json
from datetime import datetime

class AICharacterAgentTester:
    def __init__(self, base_url="https://agent-studio-51.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f", Expected: {expected_status}"
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f", Response: {response.text[:100]}"

            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {"status": "success"}
            return None

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return None

    def test_health_endpoints(self):
        """Test health and basic endpoints"""
        print("\n🔍 Testing Health Endpoints...")
        
        # Test root endpoint
        self.run_test("Root endpoint", "GET", "", 200)
        
        # Test health endpoint
        self.run_test("Health check", "GET", "health", 200)

    def test_auth_flow(self):
        """Test authentication flow"""
        print("\n🔍 Testing Authentication...")
        
        # Generate unique test user
        timestamp = datetime.now().strftime('%H%M%S')
        test_email = f"test_{timestamp}@example.com"
        test_password = "TestPass123!"
        test_name = f"Test User {timestamp}"

        # Test registration
        register_data = {
            "email": test_email,
            "password": test_password,
            "name": test_name
        }
        
        result = self.run_test("User registration", "POST", "auth/register", 200, register_data)
        if result and 'access_token' in result:
            self.token = result['access_token']
            self.user_id = result['user']['user_id']
            print(f"   Registered user: {test_email}")
        
        # Test login with same credentials
        login_data = {
            "email": test_email,
            "password": test_password
        }
        
        login_result = self.run_test("User login", "POST", "auth/login", 200, login_data)
        if login_result and 'access_token' in login_result:
            self.token = login_result['access_token']
            print(f"   Logged in user: {test_email}")
        
        # Test get current user
        self.run_test("Get current user", "GET", "auth/me", 200)
        
        # Test invalid login
        invalid_login = {
            "email": test_email,
            "password": "wrongpassword"
        }
        self.run_test("Invalid login (should fail)", "POST", "auth/login", 401, invalid_login)

    def test_character_endpoints(self):
        """Test character management"""
        if not self.token:
            print("\n❌ Skipping character tests - no auth token")
            return
            
        print("\n🔍 Testing Character Management...")
        
        # Test list characters (empty initially)
        self.run_test("List characters (empty)", "GET", "characters", 200)
        
        # Test create character
        character_data = {
            "name": "Test Character",
            "description": "A test character for API testing",
            "tags": ["test", "api"],
            "reference_images": []
        }
        
        character_result = self.run_test("Create character", "POST", "characters", 200, character_data)
        character_id = None
        if character_result and 'character_id' in character_result:
            character_id = character_result['character_id']
            print(f"   Created character: {character_id}")
        
        # Test list characters (should have one now)
        self.run_test("List characters (with data)", "GET", "characters", 200)
        
        if character_id:
            # Test get specific character
            self.run_test("Get character by ID", "GET", f"characters/{character_id}", 200)
            
            # Test update character
            update_data = {
                "description": "Updated test character description"
            }
            self.run_test("Update character", "PATCH", f"characters/{character_id}", 200, update_data)
            
            # Test delete character
            self.run_test("Delete character", "DELETE", f"characters/{character_id}", 200)

    def test_generation_endpoints(self):
        """Test AI generation endpoints"""
        if not self.token:
            print("\n❌ Skipping generation tests - no auth token")
            return
            
        print("\n🔍 Testing AI Generation...")
        
        # Test image generation
        image_data = {
            "prompt": "A simple test image of a red apple",
            "model": "gpt-image-1",
            "provider": "openai"
        }
        
        print("   Testing image generation (may take 30+ seconds)...")
        image_result = self.run_test("Generate image", "POST", "generate/image", 200, image_data)
        
        # Test video generation (this might be slow or fail due to API limits)
        video_data = {
            "prompt": "A simple test video of clouds moving",
            "model": "sora-2",
            "provider": "openai",
            "duration": 4,
            "size": "1280x720"
        }
        
        print("   Testing video generation (may take several minutes or fail due to API limits)...")
        video_result = self.run_test("Generate video", "POST", "generate/video", 200, video_data)
        
        # Test text generation
        text_data = {
            "prompt": "Say hello in a friendly way",
            "model": "gpt-5.2",
            "provider": "openai",
            "system_message": "You are a helpful assistant."
        }
        
        text_result = self.run_test("Generate text", "POST", "generate/text", 200, text_data)

    def test_library_endpoints(self):
        """Test library/generations management"""
        if not self.token:
            print("\n❌ Skipping library tests - no auth token")
            return
            
        print("\n🔍 Testing Library...")
        
        # Test get library
        self.run_test("Get library", "GET", "library", 200)
        
        # Test get library with filters
        self.run_test("Get library (images only)", "GET", "library?type=image", 200)
        self.run_test("Get library (videos only)", "GET", "library?type=video", 200)

    def test_settings_endpoints(self):
        """Test settings management"""
        if not self.token:
            print("\n❌ Skipping settings tests - no auth token")
            return
            
        print("\n🔍 Testing Settings...")
        
        # Test get settings
        settings_result = self.run_test("Get settings", "GET", "settings", 200)
        
        # Test update settings
        settings_data = {
            "theme": "dark",
            "default_image_model": "gpt-image-1",
            "default_video_model": "sora-2"
        }
        self.run_test("Update settings", "PATCH", "settings", 200, settings_data)
        
        # Test update API keys
        api_keys_data = {
            "openai_key": "test-key-123"
        }
        self.run_test("Update API keys", "POST", "settings/api-keys", 200, api_keys_data)

    def test_stats_endpoints(self):
        """Test stats endpoints"""
        if not self.token:
            print("\n❌ Skipping stats tests - no auth token")
            return
            
        print("\n🔍 Testing Stats...")
        
        # Test get stats
        self.run_test("Get user stats", "GET", "stats", 200)

    def run_all_tests(self):
        """Run all test suites"""
        print("🚀 Starting AI Character Agent API Tests")
        print(f"Testing against: {self.base_url}")
        
        # Run test suites in order
        self.test_health_endpoints()
        self.test_auth_flow()
        self.test_character_endpoints()
        self.test_generation_endpoints()
        self.test_library_endpoints()
        self.test_settings_endpoints()
        self.test_stats_endpoints()
        
        # Print summary
        print(f"\n📊 Test Summary:")
        print(f"Tests run: {self.tests_run}")
        print(f"Tests passed: {self.tests_passed}")
        print(f"Tests failed: {self.tests_run - self.tests_passed}")
        print(f"Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        # Print failed tests
        failed_tests = [t for t in self.test_results if not t['success']]
        if failed_tests:
            print(f"\n❌ Failed Tests:")
            for test in failed_tests:
                print(f"   - {test['test']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = AICharacterAgentTester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())