import requests
import sys
from datetime import datetime

class ChurchFilesAPITester:
    def __init__(self, base_url="https://ministry-vault.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response keys: {list(response_data.keys()) if isinstance(response_data, dict) else 'Non-dict response'}")
                except:
                    print(f"   Response: {response.text[:100]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")

            self.results.append({
                "test": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "response_text": response.text[:500] if not success else "OK"
            })

            return success, response.json() if success and response.text else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.results.append({
                "test": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": "ERROR",
                "success": False,
                "response_text": str(e)
            })
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "api/", 200)

    def test_health_check(self):
        """Test health check endpoint"""
        return self.run_test("Health Check", "GET", "api/health", 200)

    def test_site_info(self):
        """Test site info endpoint"""
        return self.run_test("Site Info", "GET", "api/site-info", 200)

    def test_categories_list(self):
        """Test categories list endpoint"""
        return self.run_test("Categories List", "GET", "api/categories", 200)

    def test_products_list(self):
        """Test products list endpoint"""
        return self.run_test("Products List", "GET", "api/products", 200)

    def test_featured_products(self):
        """Test featured products endpoint"""
        return self.run_test("Featured Products", "GET", "api/products/featured", 200)

    def test_memberships_list(self):
        """Test memberships list endpoint"""
        return self.run_test("Memberships List", "GET", "api/memberships", 200)

    def test_bundles_list(self):
        """Test bundles list endpoint"""
        return self.run_test("Bundles List", "GET", "api/bundles", 200)

    def test_tags_list(self):
        """Test tags list endpoint"""
        return self.run_test("Tags List", "GET", "api/tags", 200)

    def test_cart_endpoint(self):
        """Test cart endpoint (should work without auth)"""
        return self.run_test("Cart (No Auth)", "GET", "api/cart", 200)

def main():
    print("🚀 Starting ChurchFiles.Online API Tests")
    print("=" * 50)
    
    tester = ChurchFilesAPITester()

    # Run core API tests
    print("\n📡 Testing Core API Endpoints...")
    tester.test_root_endpoint()
    tester.test_health_check()
    tester.test_site_info()

    print("\n📚 Testing Content Endpoints...")
    tester.test_categories_list()
    tester.test_products_list()
    tester.test_featured_products()
    tester.test_memberships_list()
    tester.test_bundles_list()
    tester.test_tags_list()

    print("\n🛒 Testing Cart Endpoint...")
    tester.test_cart_endpoint()

    # Print summary
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed < tester.tests_run:
        print("\n❌ Failed Tests:")
        for result in tester.results:
            if not result["success"]:
                print(f"   - {result['test']}: {result['actual_status']} (expected {result['expected_status']})")
                if result["response_text"]:
                    print(f"     Error: {result['response_text'][:100]}...")

    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())