-- Steppe Frame Studio — Initial Database Seed (Owner: Sergey)
-- Resets IDs and inserts initial production, post-production, and sound packages
-- Populates 10 real studio services and 3 sample client bookings

TRUNCATE TABLE bookings, services RESTART IDENTITY;

INSERT INTO services (name, category, category_label, price, turnaround, image, alt, description)
VALUES
  (
    'Commercial Production Unit',
    'production',
    'Production',
    850000,
    'Per shoot day',
    'images/service-commercial.svg',
    'ARRI 4K cinema camera rig with studio lighting for commercial shoots',
    'Full crew with ARRI Alexa Mini LF, anamorphic lenses, gaffer lighting truck, and on-set line producer.'
  ),
  (
    'HDR Color Grading Suite',
    'post',
    'Post-Production',
    220000,
    '2–4 days',
    'images/service-grading.svg',
    'DaVinci Resolve color wheels and waveform monitor in grading theater',
    '10-bit Dolby Vision and Rec.709 theatrical color grading on calibrated OLED reference monitors.'
  ),
  (
    'CGI & VFX Compositing',
    'post',
    'Post-Production',
    420000,
    '5–10 days',
    'images/service-vfx.svg',
    'Green screen tracking markers and 3D wireframe visual effects geometry',
    'Chroma key clean-up, 3D camera tracking, set extensions, and photorealistic particle simulations.'
  ),
  (
    'Dolby Atmos Sound Mixing',
    'sound',
    'Sound & Mastering',
    260000,
    '3–5 days',
    'images/service-sound.svg',
    'Audio spectrum analyzer and studio mixing console faders',
    'Spatial 7.1.4 cinema sound design, custom Foley footsteps, ADR dialogue clean-up, and loudness mastering.'
  ),
  (
    'Heavy-Lift Cinema Drone',
    'production',
    'Production',
    310000,
    'Per shoot day',
    'images/service-drone.svg',
    'Heavy-lift octocopter drone carrying cinema gimbal camera over mountains',
    'Licensed dual-operator aerial team for high-speed car chases and mountain expedition cinematography.'
  ),
  (
    'Documentary Expedition Crew',
    'production',
    'Production',
    490000,
    'Per shoot day',
    'images/service-doc.svg',
    'Shoulder-mounted documentary camera and boom pole microphone',
    'Mobile 3-person crew ready for remote locations across Kazakhstan with solar battery backup and field audio.'
  ),
  (
    '3D CGI & Title Design',
    'post',
    'Post-Production',
    280000,
    '4–7 days',
    'images/service-3d.svg',
    'Isometric 3D rendered cinema cube for title motion design',
    'Main-on-end film title sequences, product CGI renders, and broadcast motion graphics packages.'
  ),
  (
    'Cyclorama Soundstage Rental',
    'production',
    'Production',
    190000,
    '12-hour shift',
    'images/service-stage.svg',
    'White infinity cyclorama cove stage with overhead lighting truss',
    '600 m2 acoustic pavilion in Almaty with pre-lit white infinity cove, 120 kW power grid, and makeup rooms.'
  ),
  (
    'Offline Narrative Editing',
    'post',
    'Post-Production',
    240000,
    '5–8 days',
    'images/service-editing.svg',
    'Multi-track video editing timeline with red playhead marker',
    'Story assembly, director cut pacing, multicam concert sync, and proxy workflow for commercials and shorts.'
  ),
  (
    'Theatrical 4K DCP Mastering',
    'sound',
    'Sound & Mastering',
    150000,
    '1–2 days',
    'images/service-dcp.svg',
    'Cinema projector beam illuminating 4K DCI theatrical screen',
    'Encrypted SMPTE Digital Cinema Package creation, subtitle burn-in, and full screening room quality check.'
  );

INSERT INTO bookings (client_name, client_email, shoot_date, crew_size, department, project_notes)
VALUES
  (
    'Aigerim Nurlanova',
    'aigerim@qazaqbrand.kz',
    '2027-04-12',
    14,
    'Full Commercial / Film Production',
    'Two-day automotive TV commercial in downtown Almaty and Kok-Tobe with night rain towers.'
  ),
  (
    'Ruslan Akhmetov',
    'ruslan@indiefilm.kz',
    '2027-05-03',
    6,
    'HDR Color Grading & Dolby Atmos Mix',
    'Finishing a 28-minute festival short shot on ARRI RAW; need 4K DCP and 7.1.4 theatrical mix.'
  ),
  (
    'Daria Kim',
    'daria.kim@agency-alma.kz',
    '2027-04-25',
    18,
    'Stage A Cyclorama Pavilion Rental',
    'One 12-hour studio shift on the white infinity cove for a fashion lookbook and motion reel.'
  );
