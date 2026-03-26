# Umimatsu Japanese Restaurant - PRD

## Original Problem Statement
Build a modern, professional, and conversion-focused website for a Japanese restaurant called Umimatsu Japanese Restaurant in BGC, Philippines.

## User Personas
- **Diners**: People looking for authentic Japanese food in BGC
- **Group/Event Planners**: Those seeking private dining spaces for celebrations
- **Online Orderers**: Customers wanting delivery or pickup
- **Admin/Staff**: Managing reservations and orders

## Core Requirements
1. Hero section with 4.7 rating badge and CTAs
2. Interactive menu with category filters
3. Reservation system (name, date, time, party size)
4. Internal order form with cart functionality
5. Social proof/reviews section
6. Services display (Dine-in, Takeout, Delivery, Group)
7. Photo gallery
8. Contact section with Google Maps
9. Social media integration (Facebook, Instagram)
10. Admin dashboard for management
11. Payment processing
12. WhatsApp chat integration

## What's Been Implemented (March 26, 2026)

### Phase 1 - Core Website
- [x] Full responsive website with all sections
- [x] Hero section with glassmorphism effects and rating badge
- [x] Sticky navigation with smooth scrolling
- [x] Interactive menu with 5 category tabs (All, Ramen, Sushi, Mains, Sides)
- [x] 10 menu items with images, descriptions, prices
- [x] Cart functionality with quantity controls
- [x] Order modal with checkout flow
- [x] Reservation form with date picker, time slots, party size
- [x] Reviews section with 4.7 rating display
- [x] Services section (4-column grid)
- [x] Photo gallery grid
- [x] Contact section with address, phone, hours, map
- [x] Footer with social links

### Phase 2 - Advanced Features (Added)
- [x] Admin dashboard at /admin route
  - Password-protected (password: umimatsu2024)
  - Overview tab with stats (reservations, orders, revenue)
  - Reservations management with status updates
  - Orders management with status updates
- [x] Stripe payment integration
  - Online payment option at checkout
  - Payment success/cancelled pages
  - Transaction tracking in database
- [x] WhatsApp chat button
  - Floating green button bottom-right
  - Opens WhatsApp with pre-filled message
- [x] Email templates ready (MOCKED - needs Resend API key)

## Backend APIs
### Public
- GET /api/menu - Menu items with categories
- POST /api/reservations - Create reservation
- POST /api/orders - Place order
- POST /api/contact - Contact form

### Payment
- POST /api/checkout/create-session - Create Stripe checkout
- GET /api/checkout/status/{session_id} - Check payment status
- POST /api/webhook/stripe - Stripe webhook

### Admin
- POST /api/admin/login - Admin authentication
- GET /api/admin/stats - Dashboard statistics
- GET /api/admin/reservations - All reservations
- PUT /api/admin/reservations/{id}/status - Update status
- DELETE /api/admin/reservations/{id} - Delete reservation
- GET /api/admin/orders - All orders
- PUT /api/admin/orders/{id}/status - Update status

## Tech Stack
- Frontend: React, Tailwind CSS, Shadcn/UI, React Router
- Backend: FastAPI, MongoDB, emergentintegrations (Stripe)
- Typography: Cormorant Garamond (headings), Outfit (body)
- Colors: Vermilion Red (#E63946), Ink Black (#1A1A1A), Off-White (#F9F9F8)

## Prioritized Backlog
### P0 (Critical)
- All complete

### P1 (High Priority)
- Email notifications (requires Resend API key from user)
- SMS notifications for order updates

### P2 (Medium Priority)
- User accounts for order history
- Loyalty program
- Online menu PDF download
- Multi-language support (Filipino, Japanese)
- Kitchen display system for orders

## Next Tasks
1. Add Resend API key for email notifications
2. Implement SMS notifications via Twilio
3. Add loyalty/rewards program
