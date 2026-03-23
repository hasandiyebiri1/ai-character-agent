import requests
import sys
import json
from datetime import datetime

class FocusedTester:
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

    def test_login_with_provided_credentials(self):
        """Test login with provided test credentials"""
        print("\n🔍 Testing Login with Provided Credentials...")
        
        login_data = {
            "email": "test@example.com",
            "password": "testpass123"
        }
        
        result = self.run_test("Login with test@example.com", "POST", "auth/login", 200, login_data)
        if result and 'access_token' in result:
            self.token = result['access_token']
            self.user_id = result['user']['user_id']
            print(f"   Logged in successfully as: {result['user']['email']}")
            return True
        return False

    def test_settings_and_api_keys(self):
        """Test settings and API key functionality"""
        if not self.token:
            print("\n❌ Skipping settings tests - no auth token")
            return
            
        print("\n🔍 Testing Settings and API Keys...")
        
        # Get current settings
        settings_result = self.run_test("Get current settings", "GET", "settings", 200)
        if settings_result:
            print(f"   Current Gemini key status: {settings_result.get('has_gemini_key', False)}")
            print(f"   Current OpenAI key status: {settings_result.get('has_openai_key', False)}")
        
        # Test adding Gemini API key
        gemini_key_data = {
            "gemini_key": "AIzaSyAQFpzkHg9-p-alBXYAUnQCVihU0TSo_Ps"
        }
        
        api_key_result = self.run_test("Add Gemini API key", "POST", "settings/api-keys", 200, gemini_key_data)
        
        # Verify the key was added
        updated_settings = self.run_test("Get settings after adding Gemini key", "GET", "settings", 200)
        if updated_settings:
            has_gemini = updated_settings.get('has_gemini_key', False)
            print(f"   Gemini key status after update: {has_gemini}")
            if has_gemini:
                print("   ✅ Gemini API key successfully added")
            else:
                print("   ❌ Gemini API key not detected after adding")

    def test_character_deletion(self):
        """Test character creation and deletion specifically"""
        if not self.token:
            print("\n❌ Skipping character deletion tests - no auth token")
            return
            
        print("\n🔍 Testing Character Deletion...")
        
        # First, list existing characters
        existing_chars = self.run_test("List existing characters", "GET", "characters", 200)
        if existing_chars:
            print(f"   Found {len(existing_chars)} existing characters")
        
        # Create a test character
        character_data = {
            "name": "Test Character for Deletion",
            "description": "This character will be deleted to test deletion functionality",
            "tags": ["test", "deletion"],
            "reference_images": []
        }
        
        character_result = self.run_test("Create test character", "POST", "characters", 200, character_data)
        character_id = None
        if character_result and 'character_id' in character_result:
            character_id = character_result['character_id']
            print(f"   Created character with ID: {character_id}")
        
        if character_id:
            # Verify character exists
            self.run_test("Verify character exists", "GET", f"characters/{character_id}", 200)
            
            # Test deletion
            delete_result = self.run_test("Delete character", "DELETE", f"characters/{character_id}", 200)
            
            # Verify character is deleted
            self.run_test("Verify character deleted (should return 404)", "GET", f"characters/{character_id}", 404)
            
            # List characters again to confirm
            final_chars = self.run_test("List characters after deletion", "GET", "characters", 200)
            if final_chars is not None and existing_chars is not None:
                if len(final_chars) == len(existing_chars):
                    print("   ✅ Character successfully deleted - count matches original")
                else:
                    print(f"   ❌ Character count mismatch: before={len(existing_chars)}, after={len(final_chars)}")

    def test_image_generation_with_gemini(self):
        """Test image generation with Gemini model"""
        if not self.token:
            print("\n❌ Skipping image generation tests - no auth token")
            return
            
        print("\n🔍 Testing Image Generation with Gemini...")
        
        # Test with user's own Gemini key
        image_data = {
            "prompt": "A simple red apple on a white background",
            "model": "gemini-3-pro-image-preview",
            "provider": "gemini",
            "use_own_key": True
        }
        
        print("   Testing image generation with user's Gemini key...")
        image_result = self.run_test("Generate image with Gemini (own key)", "POST", "generate/image", 200, image_data)
        
        if image_result:
            print(f"   Generation status: {image_result.get('status', 'unknown')}")
            if image_result.get('result_base64'):
                print("   ✅ Image generated successfully with base64 data")
            else:
                print("   ❌ No image data in response")

    def test_video_studio_basic(self):
        """Test basic video generation endpoint"""
        if not self.token:
            print("\n❌ Skipping video generation tests - no auth token")
            return
            
        print("\n🔍 Testing Video Studio Basic Functionality...")
        
        # Test with a simple video request
        video_data = {
            "prompt": "A simple test video of a rotating cube",
            "model": "sora-2",
            "provider": "openai",
            "duration": 4,
            "size": "1280x720",
            "use_own_key": False
        }
        
        print("   Testing video generation (may take time or fail due to API limits)...")
        video_result = self.run_test("Generate video with Sora", "POST", "generate/video", 200, video_data)
        
        if video_result:
            print(f"   Generation status: {video_result.get('status', 'unknown')}")

    def run_focused_tests(self):
        """Run focused tests for reported issues"""
        print("🚀 Starting Focused Tests for Reported Issues")
        print(f"Testing against: {self.base_url}")
        
        # Test login first
        if not self.test_login_with_provided_credentials():
            print("❌ Cannot proceed without authentication")
            return False
        
        # Run focused test suites
        self.test_settings_and_api_keys()
        self.test_character_deletion()
        self.test_image_generation_with_gemini()
        self.test_video_studio_basic()
        
        # Print summary
        print(f"\n📊 Focused Test Summary:")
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
    tester = FocusedTester()
    success = tester.run_focused_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())