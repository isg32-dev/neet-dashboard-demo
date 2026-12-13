// MOCK — see MOCKDATA.md
/**
 * Stock thumbnails for the demo content (ebooks, videos, webinars). Openly licensed photos found through
 * Openverse (CC0, public domain, CC BY, CC BY-SA), cropped to 3:4 / 16:9 and stored in
 * public/mock/thumbs/. CC BY and BY-SA need attribution: they are all listed on /credits.
 * Real build: admins upload their own images to Cloudinary; this file and the folder go away.
 */
export type StockImage = { file: string; title: string; creator: string; license: string; licenseVersion: string | null; source: string | null; provider: string };

export const STOCK_IMAGES: StockImage[] = [
  { file: "/mock/thumbs/eb-aiq-explained.jpg", title: "Oxford Union Library", creator: "Mikie_B", license: "pdm", licenseVersion: "1.0", source: "https://www.flickr.com/photos/196890605@N08/54336433926", provider: "flickr" },
  { file: "/mock/thumbs/eb-choice-filling.jpg", title: "Office Work", creator: "energepic.com", license: "cc0", licenseVersion: "1.0", source: "https://stocksnap.io/photo/office-work-42H3JH8QI5", provider: "stocksnap" },
  { file: "/mock/thumbs/eb-documents-checklist.jpg", title: "Flatlay Desk", creator: "Beauty and Fashion", license: "cc0", licenseVersion: "1.0", source: "https://stocksnap.io/photo/flatlay-desk-MSW2HCIHXJ", provider: "stocksnap" },
  { file: "/mock/thumbs/eb-fees-2027.jpg", title: "Business Man", creator: "Direct Media", license: "cc0", licenseVersion: "1.0", source: "https://stocksnap.io/photo/business-man-A92FDFKT0F", provider: "stocksnap" },
  { file: "/mock/thumbs/eb-ka-state-quota.jpg", title: "Wallace Rider Farrington High School, King Street, Kalihi, Honolulu, HI", creator: "w_lemay", license: "by-sa", licenseVersion: "2.0", source: "https://www.flickr.com/photos/59081381@N03/52130305666", provider: "flickr" },
  { file: "/mock/thumbs/eb-mh-state-quota.jpg", title: "Old Medical School", creator: "Reading Tom", license: "by", licenseVersion: "2.0", source: "https://www.flickr.com/photos/16801915@N06/51483196577", provider: "flickr" },
  { file: "/mock/thumbs/eb-neet-almanac-2027.jpg", title: "Books Stacked", creator: "Candace McDaniel", license: "cc0", licenseVersion: "1.0", source: "https://stocksnap.io/photo/books-stacked-W5VAXXV2RP", provider: "stocksnap" },
  { file: "/mock/thumbs/eb-reservation-guide.jpg", title: "Two Woman in Black Sits on Chair Near Table", creator: "quariesofficial", license: "by", licenseVersion: "2.0", source: "https://www.flickr.com/photos/190888186@N04/51670081094", provider: "flickr" },
  { file: "/mock/thumbs/eb-tn-college-guide.jpg", title: "Wallace Rider Farrington High School, King Street, Kalihi, Honolulu, HI", creator: "w_lemay", license: "by-sa", licenseVersion: "2.0", source: "https://www.flickr.com/photos/59081381@N03/52130536429", provider: "flickr" },
  { file: "/mock/thumbs/eb-up-state-quota.jpg", title: "SLU Medical School", creator: "pasa47", license: "by", licenseVersion: "2.0", source: "https://www.flickr.com/photos/53301297@N00/51951428213", provider: "flickr" },
  { file: "/mock/thumbs/vid-1.jpg", title: "Stethoscope and microscope on the table and a nurse reading a book in a blurry background.", creator: "nenadstojkovicart", license: "by", licenseVersion: "2.0", source: "https://www.flickr.com/photos/202846129@N03/54561018408", provider: "flickr" },
  { file: "/mock/thumbs/vid-10.jpg", title: "Male Nurse", creator: "Direct Media", license: "cc0", licenseVersion: "1.0", source: "https://stocksnap.io/photo/male-nurse-FVE8PSHMKY", provider: "stocksnap" },
  { file: "/mock/thumbs/vid-11.jpg", title: "Stethoscope Medical", creator: "Negative Space", license: "cc0", licenseVersion: "1.0", source: "https://stocksnap.io/photo/stethoscope-medical-RAW1RLRTM7", provider: "stocksnap" },
  { file: "/mock/thumbs/vid-12.jpg", title: "Notepad Pen", creator: "Steve Johnson", license: "cc0", licenseVersion: "1.0", source: "https://stocksnap.io/photo/notepad-pen-A4GPO5BBZD", provider: "stocksnap" },
  { file: "/mock/thumbs/vid-2.jpg", title: "Desk Office", creator: "Liam McKay", license: "cc0", licenseVersion: "1.0", source: "https://stocksnap.io/photo/desk-office-QUR0CQODB2", provider: "stocksnap" },
  { file: "/mock/thumbs/vid-3.jpg", title: "Stethoscope Medical", creator: "Negative Space", license: "cc0", licenseVersion: "1.0", source: "https://stocksnap.io/photo/stethoscope-medical-9M1HWW2JFV", provider: "stocksnap" },
  { file: "/mock/thumbs/vid-4.jpg", title: "Doctor Working", creator: "Direct Media", license: "cc0", licenseVersion: "1.0", source: "https://stocksnap.io/photo/doctor-working-WTWX4BZ4FD", provider: "stocksnap" },
  { file: "/mock/thumbs/vid-5.jpg", title: "Healthcare professional demonstrates a rapid test while seated at a desk with a stethoscope nearby", creator: "nenadstojkovicart", license: "by", licenseVersion: "2.0", source: "https://www.flickr.com/photos/202846129@N03/54579746325", provider: "flickr" },
  { file: "/mock/thumbs/vid-6.jpg", title: "Healthcare professional typing on laptop while wearing scrubs in a modern medical office environment", creator: "nenadstojkovicart", license: "by", licenseVersion: "2.0", source: "https://www.flickr.com/photos/202846129@N03/54578554787", provider: "flickr" },
  { file: "/mock/thumbs/vid-7.jpg", title: "Healthcare professional reviews X-ray images while working at a clinical office", creator: "nenadstojkovicart", license: "by", licenseVersion: "2.0", source: "https://www.flickr.com/photos/202846129@N03/54586360475", provider: "flickr" },
  { file: "/mock/thumbs/vid-8.jpg", title: "Close-up of a doctor working on her laptop in red lighting with a microscope in a blurry background.", creator: "nenadstojkovicart", license: "by", licenseVersion: "2.0", source: "https://www.flickr.com/photos/202846129@N03/54576201227", provider: "flickr" },
  { file: "/mock/thumbs/vid-9.jpg", title: "A young woman sits at a wooden desk, writing in her notebook. She appears focused and engaged in her task, with glasses resting in her hand", creator: "nenad53", license: "by", licenseVersion: "2.0", source: "https://www.flickr.com/photos/202780880@N02/54513869290", provider: "flickr" },
  { file: "/mock/thumbs/web-1.jpg", title: "Doctors Attending Video Conference", creator: "www.ilmicrofono.it", license: "by-sa", licenseVersion: "2.0", source: "https://www.flickr.com/photos/115089924@N02/51511688214", provider: "flickr" },
  { file: "/mock/thumbs/web-2.jpg", title: "Business people looking at projector during video conference in office", creator: "www.ilmicrofono.it", license: "by-sa", licenseVersion: "2.0", source: "https://www.flickr.com/photos/115089924@N02/51511869600", provider: "flickr" },
  { file: "/mock/thumbs/web-3.jpg", title: "Focused business people looking at screen during video conference", creator: "www.ilmicrofono.it", license: "by-sa", licenseVersion: "2.0", source: "https://www.flickr.com/photos/115089924@N02/51511121828", provider: "flickr" },
  { file: "/mock/thumbs/web-4.jpg", title: "Handsome young man giving a speech at a conference", creator: "www.ilmicrofono.it", license: "by-sa", licenseVersion: "2.0", source: "https://www.flickr.com/photos/115089924@N02/51511153968", provider: "flickr" },
  { file: "/mock/thumbs/web-5.jpg", title: "A smiling woman sits at a desk, holding a pen and wearing reading glasses. She appears focused on writing notes in her notebook at a simple, bright workspace", creator: "nenad53", license: "by", licenseVersion: "2.0", source: "https://www.flickr.com/photos/202780880@N02/54513699909", provider: "flickr" },
  { file: "/mock/thumbs/web-6.jpg", title: "Nurse adjusting the microscope while taking a picture with her phone.", creator: "nenadstojkovicart", license: "by", licenseVersion: "2.0", source: "https://www.flickr.com/photos/202846129@N03/54577292498", provider: "flickr" },
  { file: "/mock/thumbs/web-7.jpg", title: "Health professional examines a coin while working at a desk during a consultation in a modern office setting", creator: "nenadstojkovicart", license: "by", licenseVersion: "2.0", source: "https://www.flickr.com/photos/202846129@N03/54551059518", provider: "flickr" },
];

const FILES = new Set(STOCK_IMAGES.map((s) => s.file));

/** Seed helper: the photo named after a content id, if one was picked for it. */
export const stockThumb = (id: string) => (FILES.has(`/mock/thumbs/${id}.jpg`) ? `/mock/thumbs/${id}.jpg` : null);
