/**
 * Site Configuration
 * Customize your portfolio by editing the values in this file
 */

export const siteConfig = {
    // Branding
    brand: {
        name: 'Michal Jelinski',
        tagline: 'High-fidelity photography for those who see the world differently.',
        description: "Capturing life's most precious moments with a cinematic touch. Specializing in portraits, events, and fine art photography.",
    },

    // Contact: no email address or phone number lives in the client code (it would be readable
    // by scrapers in the public JS bundle). Visitors write through the contact form (EmailJS).

    // External Data (Google Sheets)
    externalData: {
        useExternal: true,
        sheetID: '1rMAlN6YwTkYbDk0A_j_e6CF7xyGeRDtW7QU1BUcZ9bg',
        testimonialsId: '0',
        testimonialsSheetName: 'Testimonials',
        playlistId: '1292124055',
        playlistSheetName: 'Playlists',
        obsessionsId: '1794714348',
        obsessionsSheetName: 'Obsession',
        photographerImagesId: '458562337',
        photographerImagesSheetName: 'photoImages',
        designerImagesId: '65051388',
        designerImagesSheetName: 'designerImages',
        feautredPhotoId: '1109124500',
        feautredPhotoSheetName: 'feautredPhotos',
    },

    // Social Media Links
    social: {
        instagram: 'https://www.instagram.com/jelinski_photo/',
        instagram2: 'https://www.instagram.com/belialdesign/',
        linkedin: 'https://www.linkedin.com/in/michal-jelinski1/',
        youtube: 'https://www.youtube.com/@BelialDesign/videos',
        behance: 'https://www.behance.net/michajeliski1',
        facebook: 'https://facebook.com/jelinski_photo',
        messenger: 'https://m.me/jelinski_photo',
        tiktok: 'https://www.tiktok.com/@jelinski_photo',
        twitter: 'https://x.com/jelinski_photo',
    },
    socialName: {
        instagram: '@jelinski_photo',
        instagram2: '@belialdesign',
        linkedin: 'Michal Jelinski',
        youtube: '@BelialDesign',
        behance: 'michajeliski1',
        facebook: 'Michal Jelinski',
        messenger: 'm.me/jelinski_photo',
        tiktok: '@jelinski_photo',
        twitter: '@jelinski_photo',
    },

    // Global Social Links Visibility Switches (set to false to hide platform across the site)
    socialEnabled: {
        instagram: true,
        instagram2: true,
        linkedin: true,
        youtube: true,
        behance: false,
        facebook: true,
        messenger: true,
        tiktok: false, 
        twitter: false,
    },

    // Booking & Scheduling Info (Cal.com)
    booking: {
        status: 'open', // 'open' | 'limited' | 'closed'
        currentSeason: '2026',
        availability: 'Booking currently open for Tricity & traveling projects.',
        calcomUsername: 'jelinski-photo', // Your Cal.com username
        calcomLink: 'https://cal.com/jelinski-photo',
        eventTypes: {
            portrait: 'jelinski-photo/30min',
            brand: 'jelinski-photo/30min',
            event: 'jelinski-photo/30min',
            consultation: 'jelinski-photo/15min',
            '15min': 'jelinski-photo/15min',
            '30min': 'jelinski-photo/30min',
        },
        bookingUrl: '/contact',
    },

    // About Section
    about: {
        bio: "I'm a photographer based in New York City, obsessed with light, shadow, and the raw emotion of the moment. With over 5 years of experience in both digital and film photography, I strive to create images that feel timeless.",
    },

    // Experience/Work History
    experience: [
        {
            role: 'Photographer',
            company: 'Jelinski Photo',
            period: '2023.09 - Present',
            description: 'Editorial shoots, fashion weeks, and celebrity portraits.',
            place: 'Tricity, Poland',
        },
        {
            role: 'UI/UX Designer & Frontend Developer',
            company: 'FastTony',
            period: '2021.07 - 2023.08',
            description: 'Editorial shoots, fashion weeks, and celebrity portraits.',
            place: 'Rumia, Poland',
        },
        {
            role: 'Photographer',
            company: 'Baltic Sail',
            period: '2022.08.28',
            description: 'I captured and documented the vibrant atmosphere of the Baltic Sail event in Gdańsk, showcasing its diverse attractions, including music concerts, educational activities for children, and dining areas. My team and I embarked on a motorboat cruise to capture the majestic sailing ships and their crew in detail.',
            place: 'Gdansk, Poland',
        },
        {
            role: 'Graphic Designer',
            company: 'Press Office of the Maritime University of Gdynia',
            period: '2019.10 - 2020.06',
            description: 'Managed studio operations, lighting setups, and client relations.',
            place: 'Gdynia, Poland',
        }
    ],

    // Music Playlist (for About page)
    playlist: [
        { title: 'Music', platform: 'Youtube', url: 'https://youtube.com/playlist?list=PLrrdqmv-Sk5Y68SQzfL48NQVaf9o8Ew5a&si=3Xz4D_9wjVHSOFup' },
        { title: 'PL Rap', platform: 'Youtube', url: 'https://youtube.com/playlist?list=PLrrdqmv-Sk5Zp4QqYVrk2uI-DbbOPu2xp&si=fuHiZNGuCJv6EFOE' },
        { title: 'Indie', platform: 'Youtube', url: 'https://youtube.com/playlist?list=PLrrdqmv-Sk5b0y3i4VHXOebhKI4boH9V4&si=PB7u3hkh-t2IOpZT' },
        { title: 'Rock', platform: 'Youtube', url: 'https://youtube.com/playlist?list=PLrrdqmv-Sk5bBJ2HdptokOt_rhZDJt4LP&si=sh02LbCkMacgaPlT' },
        { title: 'Electro', platform: 'Youtube', url: 'https://youtube.com/playlist?list=PLrrdqmv-Sk5Zab4yZIs8vjlGxxMtdj7n0&si=lBNOpvRyAo_UDI4B' },
        { title: 'House', platform: 'Youtube', url: 'https://youtube.com/playlist?list=PLrrdqmv-Sk5ZdoZi5UBBNZmNKZTDu1yOH&si=Ri3BYnEaleirb176' },
        { title: 'International Rap', platform: 'Youtube', url: 'https://youtube.com/playlist?list=PLrrdqmv-Sk5ZAmeURtf2B5onc7Kkny1P6&si=pyeHnm6NsUD2kp6T' },
        { title: 'Drumm & Bass', platform: 'Youtube', url: 'https://youtube.com/playlist?list=PLrrdqmv-Sk5Zp8R0Eobcu0Xx4HaEoQyiU&si=sqQ6BGZGbGj9jaqV' },
        { title: 'Dubstep', platform: 'Youtube', url: 'https://youtube.com/playlist?list=PLrrdqmv-Sk5a8U_KJn253imVdgGd1BV10&si=UkjGlk6JiBtRbRCI' },
        { title: 'Rap', platform: 'Youtube', url: 'https://youtube.com/playlist?list=PLrrdqmv-Sk5bntSETieU77S1b42qkuwAZ&si=hQifltR706Q9xX-P' },
        { title: 'Shadow', platform: 'Youtube', url: 'https://youtube.com/playlist?list=PLrrdqmv-Sk5a4fs8sIoHT6DugTtg2VvMJ&si=DuEOpFYBHyENd5Cd' },
        { title: 'Big Room', platform: 'Youtube', url: 'https://youtube.com/playlist?list=PLrrdqmv-Sk5aRFl9t6eSBunkZRm9wtia0&si=rfaApFBoB3gu903t' },
        {
            title: '1-800 Oswiecenie NoSkit',
            platform: 'Spotify',
            url: 'https://open.spotify.com/playlist/6VDbcculglYwX1aHcYXQ6u?si=b251d2b4f59d42be',
            thumbnail: 'https://i.scdn.co/image/ab67616d00001e020b7d805ca76219f2be598ccf'
        },
        {
            title: 'Drumm & Bass',
            platform: 'SoundCloud',
            url: 'https://soundcloud.com/micha-jeli-ski/sets/drumm-bass/s-sB27kgWoa4T?si=2410ab0c2fc240f39117db45c22eb416&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing',
            thumbnail: 'https://i1.sndcdn.com/artworks-ZTb354X9GYiJpUWT-42eqMA-t200x200.jpg'
        },
    ],

    // SEO & Metadata
    seo: {
        title: 'Michal Jelinski - Professional Photography Portfolio',
        description: 'High-fidelity photography portfolio showcasing portraits, events photography.',
        keywords: ['photography', 'portfolio', 'photographer', 'professional photography', 'portraits', 'events'],
        author: 'Michal Jelinski',
        twitterHandle: '@jelinski_',
    },

    // Legal
    legal: {
        privacyPolicyUrl: '#',
        termsOfServiceUrl: '#',
        copyrightYear: new Date().getFullYear(),
        copyrightHolder: 'Michal Jelinski Photography',
    },

    // Gallery Page Filter Bar Configuration
    // As a developer, customize which categories display and their order on the Gallery page
    gallery: {
        displayCategories: [
            // "session" photos are shown as "portrait" (see normalizeCategory in gallery/categories.ts)
            "portrait",
            "birthday",
            "wedding",
            "event",
            "social-event",
            "client",
            "travel",
            "street",
            "architecture",
            "cars",
            "various",
        ],
        // Set to true to show all configured categories above; set to false to hide categories with 0 photos
        showEmptyCategories: true,
    },

    // Features
    features: {
        enableBlog: false,
        enableBooking: false,
        enableGalleryFilters: true,
        enableLanguageSwitcher: true,
    },
};

export type SiteConfig = typeof siteConfig;
