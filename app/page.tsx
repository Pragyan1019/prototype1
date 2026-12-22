import CaseStudies from '@/components/CaseStudies';
import Footer from '@/components/Footer';
import Hero from '@/components/Hero';
import Nav from '@/components/Nav';
import Product from '@/components/Product';
import SmoothScroll from '@/components/SmoothScroll';
import Testimonials from '@/components/Testimonials';
import WhatWeDo from '@/components/WhatWeDo';

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <WhatWeDo />
        <CaseStudies />
        <Testimonials />
        <Product />
      </main>
      <Footer />
    </>
  );
}
