import React from "react";
import AboutUsPage from "../page-layouts/about-us/about-us";

export function Component({ props = {} }) {
  const heading = props?.heading?.value || "About Us";
  const content =
    props?.content?.value?.code ||
    props?.content?.code ||
    props?.content?.value ||
    "";

    const testingHtml = `
      <div class="contentBody">
        <h4 class="about-us-heading">ABOUT US</h4>
        <p class="intro-text">
          Established in 1892, Levisons has been at the forefront of the fashion industry for over 120 years. The Levisons name is one indisputably synonymous with luxury and exclusivity. Levisons stores offer the contemporary chic and classic elegance of high-end international brands such as Hugo Boss, HUGO, Lacoste, Michael Kors, Coach, Emporio Armani, Tiger of Sweden, Paul Smith and Levisons (our own label) products. The Levisons stores strive to mirror the key attributes of the brands we hold. Levisons, as a brand, is keen on innovation, creativity and progress and is continuously looking for new brands and styles to introduce into the South African market.
        </p>
        
        <div class="section">
          <h3 class="section-heading">COACH</h3>
          <p class="textArea">
            Founded in 1941, Coach is a leading design house of modern luxury accessories and lifestyle collections, with a long-standing reputation built on quality craftsmanship. Defined by a free-spirited, all-American attitude, the brand approaches design with a modern vision, reimagining luxury for today with an authenticity and innovation that is uniquely Coach. All over the world, the Coach name is synonymous with effortless New York style.
          </p>
        </div>

        <div class="section">
          <h3 class="section-heading">MICHAEL KORS</h3>
          <p class="textArea">
            Michael Kors is a world-renowned, award-winning designer of luxury accessories and ready-to-wear. His namesake company, established in 1981, currently produces a range of products under his signature Michael Kors Collection, MICHAEL Michael Kors and Michael Kors Mens labels. These products include accessories, footwear, watches, jewellery, women's and men's ready-to-wear, wearable technology, eyewear and a full line of fragrance products.
          </p>
        </div>

        <div class="section">
          <h3 class="section-heading">HUGO BOSS</h3>
          <p class="textArea">
            Hugo Boss, often styled as BOSS, is a German luxury fashion house headquartered in Germany. The company was founded by Hugo Ferdinand Boss in 1924 and produces clothing, accessories, footwear and fragrances. Hugo Boss offers an array of casual wear as well as crisp tailoring and accessories.
          </p>
        </div>

        <div class="section">
          <h3 class="section-heading">HUGO</h3>
          <p class="textArea">
            HUGO is the fashion spearhead within the HUGO BOSS brand world. Offering contemporary design trends for both business and leisure, the brand stands for progressive looks and edgy, urban attitude. The collections are consistently set self-confident, stylish accents; shoes, accessories and licensed fragrances round out the ranges.
          </p>
        </div>

        <div class="section">
          <h3 class="section-heading">EMPORIO ARMANI</h3>
          <p class="textArea">
            Emporio Armani is a brand that falls under the Giorgio Armani name. Emporio Armani is a more youthful inspired Armani Line that markets for younger adults. Products encompassed by this brand include ready-to-wear clothes, sunglasses, perfume, accessories and watches.
          </p>
          <h3 class="section-heading">EA7</h3>
          <p class="textArea">
            EA7 is the luxury sportswear line powered by Giorgio Armani and covers everything from gym attire to ski wear and as expected it produces products of the highest quality. This sportswear line has been attributed to Giorgio's love of sport. He is the president of a Milan based basketball team as well as being an avid Inter Milan fan.
          </p>
        </div>

        <div class="section">
          <h3 class="section-heading">LACOSTE</h3>
          <p class="textArea">
            Young tennis prodigy René Lacoste is 19 and likes a challenge. His team captain promises him the crocodile leather suitcase the player admired in a store window if he wins his upcoming match. René doesn't win but he had the determination of the crocodile on court, which is why an American journalist gave him this nickname. The crocodile takes shape in 1927 under the pen of designer Robert George. An early fan of customization, René Lacoste immediately has it embroidered on his blazers. A few years later, the polo sees the light of day. The crocodile over the heart makes Lacoste the first brand to display a visible logo on an article of clothing.
          </p>
        </div>

        <div class="section">
          <h3 class="section-heading">LONGCHAMP</h3>
          <p class="textArea">
            Longchamp is a French luxury leather goods company, founded in Paris in 1948 by Jean Cassegrain. Jean Cassegrain produced the world's first luxury leather-covered pipes, then expanded into small leather goods. Longchamp launched its first women hangbag in 1971 and became one of France's leading leather goods market. The company's products include its innovative "Le Pliage" women's foldable handbag. Le Pliage's signature design, which originated in nylon, has been re-envisioned and re-invented in countless shapes, patterns, colors and fabrics. The company today designs and manufactures a wide range of luxury goods including leather and canvas handbags, luggage, shoes, travel items and fashion accessories.
          </p>
        </div>

        <div class="section">
          <h3 class="section-heading">PAUL SMITH</h3>
          <p class="textArea">
            Sir Paul Smith, a pillar of the London design scene and a veteran designer, has built a global British brand that now has 12 lines, including ready-to-wear for men and women, a denim line, a watch line, accessories, shoes and fragrances. The brand is celebrating its 50th anniversary, marked by the release of "Paul Smith," a book of 50 objects that have inspired the designer, and launch of Paul Smith's Foundation, an online archive of the best advice Smith has given and received over the decades, aimed at helping young creatives.
          </p>
        </div>

        <div class="section">
          <h3 class="section-heading">TIGER OF SWEDEN</h3>
          <p class="textArea">
            Tiger of Sweden is a Stockholm-based fashion house established in 1903 with a heritage in tailoring. For more than a century Tiger of Sweden has stood for style with purpose, dressing men and women for whom true style is about the confidence to be themselves.</br> The brand founders Marcus Schwarzman and Hjalmar Nordström built the company on the Scandinavian principles of equality and fairness. Tiger of Sweden was first to bring ready-to-wear tailoring to Sweden, making suits accessible not solely for the rich few, but for the working many. Tailoring has defined the brand ever since, with an emphasis on cut, shape and fabric. The company is defined by a belief in change – a faith that people can change anything, which means everything. Continuing that tradition into the 21st century, Tiger of Sweden sees its role as a curator of culture, believing in creativity as force.
          </p>
        </div>
      </div>

      <style> 
        .contentBody {
          margin-top: 16px;
          padding-bottom: 1px;
        }

        .about-us-heading {
          font-family: 'averta';
          font-size: 17.5px;
          font-weight: 500;
          color: #424242;
          margin-bottom: 28px;
          line-height: 24.0625px;
          letter-spacing: normal;
          opacity: 0.9;
        }

        .intro-text {
          margin-bottom: 8px;
          display: block;
          font-style: normal;
          font-weight: 400;
          font-size: 17.5px;
          color: #424242;
          letter-spacing: normal;
          line-height: 24.0625px;
          font-family: 'averta'; 
          opacity: 0.8;
        }

        .section {
          margin-bottom: 36px;
        }

        .section:nth-of-type(1),
        .section:nth-of-type(2),
        .section:nth-of-type(3){
            width: 54.905063%;
        }

        .section:nth-last-child(2) {
          margin-bottom: 60px;
        }

        .section:last-child {
          margin-bottom: 106px;
        }

        .section-heading {
          font-family: 'averta';
          font-size: 17.5px;
          font-weight: 500;
          color: #424242;
          margin-bottom: 8px;
          margin-top: 0;
          line-height: 24.0625px;
          letter-spacing: normal;
          opacity: 0.9;
        }

        .textArea {
          display: block;
          margin-bottom: 8px;
          font-style: normal;
          font-weight: 400;
          font-size: 17.5px;
          color: #424242;
          letter-spacing: normal;
          line-height: 24.0625px;
          font-family: 'averta'; 
          opacity: 0.8;
        }

        .textArea:last-child {
          margin-bottom: 0; 
        }

        @media screen and (max-width: 768px) {
          .about-us-heading {
            font-size: 15.5px;
            line-height: 21.3125px;
            margin-bottom: 24px;
          }

          .intro-text {
            font-size: 15.5px;
            line-height: 21.3125px;
            margin-bottom: 8px;
          }

          .contentBody {
            margin-top: 14px;
          }

          .section {
            margin-bottom: 32px;
          }

          .section:nth-of-type(1),
          .section:nth-of-type(2),
          .section:nth-of-type(3){
              width: 100%;
          }
         
          .section:nth-last-child(2) {
            margin-bottom: 53px;
          }

          .section:last-child {
            margin-bottom: 106px;
          }

          .section-heading {
            font-size: 15.5px;
            line-height: 21.3125px;
          }

          .textArea {
            font-size: 15.5px;
            margin-bottom: 8px;
            line-height: 21.3125px; 
          }
        }
      </style>
    `;
    
  return (
    //   <AboutUsPage title="About Us" content={testingHtml}/>
      <AboutUsPage title={heading} content={content} />
  );
}

export const settings = {
  label: "About Us template",
  props: [
    {
      id: "heading",
      label: "Heading",
      type: "text",
      default: "About Us",
      info: "Main page title.",
    },
    {
      id: "content",
      label: "Content",
      type: "code",
      default: "",
      info: "Rich text editor content for the About Us.",
    },
  ],
  blocks: [],
};

export default Component;


