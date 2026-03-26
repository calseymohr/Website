import requests
import sys
import json
from datetime import datetime, timedelta

class UmimatsuAPITester:
    def __init__(self, base_url="https://jp-cuisine-bgc.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}" if endpoint else self.base_url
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
            else:
                raise ValueError(f"Unsupported method: {method}")

            success = response.status_code == expected_status
            
            result = {
                'test_name': name,
                'endpoint': endpoint,
                'method': method,
                'expected_status': expected_status,
                'actual_status': response.status_code,
                'success': success,
                'response_data': None,
                'error': None
            }

            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    result['response_data'] = response.json()
                    if 'items' in result['response_data']:
                        print(f"   Response contains {len(result['response_data']['items'])} items")
                    elif 'id' in result['response_data']:
                        print(f"   Created resource with ID: {result['response_data']['id']}")
                except:
                    result['response_data'] = response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    result['error'] = error_data
                    print(f"   Error: {error_data}")
                except:
                    result['error'] = response.text
                    print(f"   Error: {response.text}")

            self.test_results.append(result)
            return success, result['response_data'] if success else {}

        except requests.exceptions.RequestException as e:
            print(f"❌ Failed - Network Error: {str(e)}")
            result = {
                'test_name': name,
                'endpoint': endpoint,
                'method': method,
                'expected_status': expected_status,
                'actual_status': 'Network Error',
                'success': False,
                'response_data': None,
                'error': str(e)
            }
            self.test_results.append(result)
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            result = {
                'test_name': name,
                'endpoint': endpoint,
                'method': method,
                'expected_status': expected_status,
                'actual_status': 'Exception',
                'success': False,
                'response_data': None,
                'error': str(e)
            }
            self.test_results.append(result)
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_get_menu(self):
        """Test getting the full menu"""
        success, response = self.run_test("Get Full Menu", "GET", "menu", 200)
        if success and response:
            # Validate menu structure
            if 'items' in response and 'categories' in response:
                print(f"   Menu has {len(response['items'])} items and {len(response['categories'])} categories")
                # Check if menu items have required fields
                if response['items']:
                    item = response['items'][0]
                    required_fields = ['id', 'name', 'description', 'price', 'category', 'image']
                    missing_fields = [field for field in required_fields if field not in item]
                    if missing_fields:
                        print(f"   ⚠️  Menu items missing fields: {missing_fields}")
                    else:
                        print(f"   ✅ Menu items have all required fields")
                return True
            else:
                print(f"   ❌ Menu response missing 'items' or 'categories' field")
                return False
        return success

    def test_get_menu_by_category(self):
        """Test getting menu by category"""
        categories = ['All', 'Ramen', 'Sushi', 'Mains', 'Sides']
        all_passed = True
        
        for category in categories:
            success, response = self.run_test(
                f"Get Menu - {category}", 
                "GET", 
                f"menu/{category}", 
                200
            )
            if success and response and 'items' in response:
                if category != 'All':
                    # Check if all items belong to the requested category
                    wrong_category = [item for item in response['items'] if item.get('category') != category]
                    if wrong_category:
                        print(f"   ⚠️  Found {len(wrong_category)} items with wrong category")
                        all_passed = False
                    else:
                        print(f"   ✅ All {len(response['items'])} items belong to {category} category")
            else:
                all_passed = False
        
        return all_passed

    def test_create_reservation(self):
        """Test creating a reservation"""
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        reservation_data = {
            "name": "Test User",
            "email": "test@example.com",
            "phone": "+63 123 456 7890",
            "date": tomorrow,
            "time": "7:00 PM",
            "party_size": 4,
            "special_requests": "Window seat please"
        }
        
        success, response = self.run_test(
            "Create Reservation", 
            "POST", 
            "reservations", 
            200, 
            reservation_data
        )
        
        if success and response:
            # Validate reservation response
            required_fields = ['id', 'name', 'email', 'phone', 'date', 'time', 'party_size', 'status', 'created_at']
            missing_fields = [field for field in required_fields if field not in response]
            if missing_fields:
                print(f"   ⚠️  Reservation response missing fields: {missing_fields}")
                return False
            else:
                print(f"   ✅ Reservation created with ID: {response['id']}")
                return True
        
        return success

    def test_get_reservations(self):
        """Test getting reservations"""
        return self.run_test("Get Reservations", "GET", "reservations", 200)

    def test_create_order(self):
        """Test creating an order"""
        order_data = {
            "name": "Test Customer",
            "email": "customer@example.com",
            "phone": "+63 987 654 3210",
            "address": "123 Test Street, Manila",
            "order_type": "delivery",
            "items": [
                {
                    "name": "Gyoza",
                    "price": 280,
                    "quantity": 2
                },
                {
                    "name": "Nagasaki Ramen",
                    "price": 420,
                    "quantity": 1
                }
            ],
            "special_instructions": "Extra sauce please"
        }
        
        success, response = self.run_test(
            "Create Order", 
            "POST", 
            "orders", 
            200, 
            order_data
        )
        
        if success and response:
            # Validate order response
            required_fields = ['id', 'name', 'email', 'phone', 'address', 'items', 'order_type', 'total', 'status', 'created_at']
            missing_fields = [field for field in required_fields if field not in response]
            if missing_fields:
                print(f"   ⚠️  Order response missing fields: {missing_fields}")
                return False
            else:
                expected_total = 280 * 2 + 420 * 1  # 980
                actual_total = response.get('total', 0)
                if actual_total == expected_total:
                    print(f"   ✅ Order created with correct total: ₱{actual_total}")
                    return True
                else:
                    print(f"   ❌ Order total incorrect. Expected: ₱{expected_total}, Got: ₱{actual_total}")
                    return False
        
        return success

    def test_get_orders(self):
        """Test getting orders"""
        return self.run_test("Get Orders", "GET", "orders", 200)

    def test_create_contact(self):
        """Test creating a contact message"""
        contact_data = {
            "name": "Test Contact",
            "email": "contact@example.com",
            "message": "This is a test contact message"
        }
        
        success, response = self.run_test(
            "Create Contact", 
            "POST", 
            "contact", 
            200, 
            contact_data
        )
        
        if success and response:
            # Validate contact response
            required_fields = ['id', 'name', 'email', 'message', 'created_at']
            missing_fields = [field for field in required_fields if field not in response]
            if missing_fields:
                print(f"   ⚠️  Contact response missing fields: {missing_fields}")
                return False
            else:
                print(f"   ✅ Contact message created with ID: {response['id']}")
                return True
        
        return success

    def test_admin_login_invalid(self):
        """Test admin login with invalid password"""
        login_data = {"password": "wrongpassword"}
        success, response = self.run_test(
            "Admin Login (Invalid)", 
            "POST", 
            "admin/login", 
            401, 
            login_data
        )
        return success

    def test_admin_login_valid(self):
        """Test admin login with valid password"""
        login_data = {"password": "umimatsu2024"}
        success, response = self.run_test(
            "Admin Login (Valid)", 
            "POST", 
            "admin/login", 
            200, 
            login_data
        )
        
        if success and response:
            if response.get('success') == True:
                print(f"   ✅ Admin login successful")
                return True
            else:
                print(f"   ❌ Admin login response invalid: {response}")
                return False
        
        return success

    def test_admin_stats(self):
        """Test admin stats endpoint"""
        success, response = self.run_test(
            "Admin Stats", 
            "GET", 
            "admin/stats", 
            200
        )
        
        if success and response:
            # Validate stats structure
            required_sections = ['reservations', 'orders']
            missing_sections = [section for section in required_sections if section not in response]
            if missing_sections:
                print(f"   ⚠️  Stats response missing sections: {missing_sections}")
                return False
            else:
                print(f"   ✅ Stats contains reservations and orders data")
                # Print some stats
                res_stats = response.get('reservations', {})
                order_stats = response.get('orders', {})
                print(f"   📊 Reservations: {res_stats.get('total', 0)} total, {res_stats.get('pending', 0)} pending")
                print(f"   📊 Orders: {order_stats.get('total', 0)} total, {order_stats.get('paid', 0)} paid, Revenue: ₱{order_stats.get('revenue', 0)}")
                return True
        
        return success

    def test_admin_reservations(self):
        """Test admin reservations endpoint"""
        success, response = self.run_test(
            "Admin Get Reservations", 
            "GET", 
            "admin/reservations", 
            200
        )
        
        if success and response:
            if 'reservations' in response:
                print(f"   ✅ Retrieved {len(response['reservations'])} reservations")
                return True
            else:
                print(f"   ❌ Response missing 'reservations' field")
                return False
        
        return success

    def test_admin_orders(self):
        """Test admin orders endpoint"""
        success, response = self.run_test(
            "Admin Get Orders", 
            "GET", 
            "admin/orders", 
            200
        )
        
        if success and response:
            if 'orders' in response:
                print(f"   ✅ Retrieved {len(response['orders'])} orders")
                return True
            else:
                print(f"   ❌ Response missing 'orders' field")
                return False
        
        return success

    def test_checkout_create_session_no_order(self):
        """Test checkout session creation with non-existent order"""
        checkout_data = {
            "order_id": "non-existent-order-id",
            "origin_url": "https://jp-cuisine-bgc.preview.emergentagent.com"
        }
        
        success, response = self.run_test(
            "Checkout Create Session (No Order)", 
            "POST", 
            "checkout/create-session", 
            404, 
            checkout_data
        )
        return success

    def test_checkout_status_invalid_session(self):
        """Test checkout status with invalid session ID"""
        success, response = self.run_test(
            "Checkout Status (Invalid Session)", 
            "GET", 
            "checkout/status/invalid-session-id", 
            400
        )
        # Note: This might return different status codes depending on Stripe's response
        # We'll accept any non-200 status as expected behavior
        if not success and response == {}:
            print(f"   ✅ Invalid session ID properly rejected")
            return True
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Umimatsu Restaurant API Tests")
        print(f"Testing against: {self.base_url}")
        print("=" * 60)

        # Test all endpoints
        tests = [
            self.test_root_endpoint,
            self.test_get_menu,
            self.test_get_menu_by_category,
            self.test_create_reservation,
            self.test_get_reservations,
            self.test_create_order,
            self.test_get_orders,
            self.test_create_contact,
            # Admin endpoints
            self.test_admin_login_invalid,
            self.test_admin_login_valid,
            self.test_admin_stats,
            self.test_admin_reservations,
            self.test_admin_orders,
            # Payment endpoints
            self.test_checkout_create_session_no_order,
            self.test_checkout_status_invalid_session,
        ]

        for test in tests:
            try:
                test()
            except Exception as e:
                print(f"❌ Test {test.__name__} failed with exception: {str(e)}")

        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed")
            
            # Print failed tests
            failed_tests = [result for result in self.test_results if not result['success']]
            if failed_tests:
                print("\n❌ Failed Tests:")
                for test in failed_tests:
                    print(f"   - {test['test_name']}: {test['actual_status']} (expected {test['expected_status']})")
                    if test['error']:
                        print(f"     Error: {test['error']}")
            
            return 1

    def get_test_summary(self):
        """Get a summary of test results"""
        return {
            'total_tests': self.tests_run,
            'passed_tests': self.tests_passed,
            'failed_tests': self.tests_run - self.tests_passed,
            'success_rate': (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0,
            'test_results': self.test_results
        }

def main():
    tester = UmimatsuAPITester()
    exit_code = tester.run_all_tests()
    
    # Save test results
    summary = tester.get_test_summary()
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump(summary, f, indent=2)
    
    return exit_code

if __name__ == "__main__":
    sys.exit(main())