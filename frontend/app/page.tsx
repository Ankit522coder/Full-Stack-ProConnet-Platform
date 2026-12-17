import Link from "next/link";
import Image from "next/image";
import styles from "./styles/Home.module.css";
import UserLayout from "./layout/UserLayout";

export default function Home() {
  return (
    <UserLayout>
      <div className={styles.container}>
        <div className={styles.mainContainer}>
          <div className={styles.mainContainer__left}>

            <p> Connect with Friends without Exaggeration </p>

            <p> A True social platform, with stories no blufs !</p>

            <Link href="/login" className={styles.buttonJoin}>
              <p>Join Now</p>
            </Link>

          </div>

          <div className={styles.mainContainer__right}>
            <Image
              src="/images/homemain_connection.png"
              alt="People connecting on the platform"
              width={600}
              height={400}
              priority
            />

          </div>
        </div>
      </div>
      
    </UserLayout>
  );
}
