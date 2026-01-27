export interface Event {
    title: string;
    image: string;
    slug: string;
    location: string;
    date: string;
    time: string;
}

export const events: Event[] = [
    {
        title: "React Summit 2026",
        image: "/images/event1.png",
        slug: "react-summit-2026",
        location: "Amsterdam, Netherlands",
        date: "June 13-17, 2026",
        time: "9:00 AM - 6:00 PM",
    },
    {
        title: "Google I/O Extended Lagos",
        image: "/images/event2.png",
        slug: "google-io-extended-lagos",
        location: "Lagos, Nigeria",
        date: "May 20, 2026",
        time: "10:00 AM - 5:00 PM",
    },
    {
        title: "HackLagos 2026",
        image: "/images/event3.png",
        slug: "hacklagos-2026",
        location: "Yaba, Lagos",
        date: "March 7-8, 2026",
        time: "8:00 AM - 10:00 PM",
    },
    {
        title: "Next.js Conf",
        image: "/images/event4.png",
        slug: "nextjs-conf-2026",
        location: "San Francisco, USA",
        date: "October 24, 2026",
        time: "9:00 AM - 5:00 PM",
    },
    {
        title: "DevFest Africa",
        image: "/images/event5.png",
        slug: "devfest-africa-2026",
        location: "Nairobi, Kenya",
        date: "November 14-15, 2026",
        time: "9:00 AM - 6:00 PM",
    },
    {
        title: "AWS re:Invent",
        image: "/images/event6.png",
        slug: "aws-reinvent-2026",
        location: "Las Vegas, USA",
        date: "December 2-6, 2026",
        time: "8:00 AM - 8:00 PM",
    },
];
