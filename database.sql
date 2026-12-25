-- Himalayan Clash database. Import in phpMyAdmin (or just open setup.php).
-- MariaDB dump 10.19  Distrib 10.11.14-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: nepal_fighters
-- ------------------------------------------------------
-- Server version	10.11.14-MariaDB-0ubuntu0.24.04.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `nepal_fighters`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `nepal_fighters` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */;

USE `nepal_fighters`;

--
-- Table structure for table `fighters`
--

DROP TABLE IF EXISTS `fighters`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `fighters` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(40) NOT NULL,
  `title` varchar(60) NOT NULL,
  `category` varchar(10) NOT NULL,
  `skin` char(7) NOT NULL,
  `outfit` char(7) NOT NULL,
  `accent` char(7) NOT NULL,
  `headgear` varchar(20) NOT NULL,
  `weapon` varchar(20) NOT NULL,
  `extra` varchar(20) NOT NULL,
  `hair` varchar(10) NOT NULL,
  `hp` int(11) NOT NULL,
  `power` int(11) NOT NULL,
  `speed` int(11) NOT NULL,
  `ultimate_name` varchar(60) NOT NULL,
  `ultimate_fx` varchar(20) NOT NULL,
  `ultimate_sound` varchar(120) NOT NULL,
  `voice_pitch` decimal(3,2) NOT NULL,
  `voice_rate` decimal(3,2) NOT NULL,
  `intro_line` varchar(160) NOT NULL,
  `ultimate_line` varchar(160) NOT NULL,
  `win_line` varchar(160) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fighters`
--

LOCK TABLES `fighters` WRITE;
/*!40000 ALTER TABLE `fighters` DISABLE KEYS */;
INSERT INTO `fighters` VALUES
(1,'Shiva','Mahadev, Lord of Kailash','god','#7d9fd6','#c8772e','#e5e7eb','jata','trident','thirdeye','beard',115,112,90,'Tandava of Kailash','lightning','assets/sounds/shiva.wav',0.60,0.85,'Shanta bhaera aaunu. (Come with a calm mind.)','Har Har Mahadev! Tandava suru bhayo! (The Tandava begins!)','Krodh tyaga, abhyas gara. (Let go of anger and keep practising.)'),
(2,'Hanuman','Son of the Wind','god','#d9793f','#c62828','#fbbf24','crown','mace','tail','short',115,110,100,'Sanjeevani Smash','shockwave','assets/sounds/hanuman.wav',0.75,1.00,'Jai Shri Ram! Ma tayar chhu. (I am ready.)','Pahad nai uthauchhu! (I will lift the whole mountain!)','Bal bhanda thulo bhakti ho. (Devotion is greater than strength.)'),
(3,'Mahakali','Protector of Dharma','god','#3b4a8c','#991b1b','#facc15','crown','sword','garland','long',100,120,105,'Fire of Mahakali','fire','assets/sounds/kali.wav',1.20,0.90,'Adharma ko anta nischit chha. (Injustice will surely end.)','Jwala utha! (Rise, flames!)','Sachai ko jeet bhayo. (Truth has won.)'),
(4,'Krishna','Keeper of the Flute','god','#5b8dd9','#f2b705','#0f9d8a','peacock','flute','garland','long',100,100,115,'Melody Chakra','spin','assets/sounds/krishna.wav',1.15,0.95,'Muskuraera khelaun. (Let us play with a smile.)','Banshi ko dhun suna! (Hear the flute!)','Khel sakiyo, mitrata rahyo. (The game ends, friendship stays.)'),
(5,'Balbhadra Kunwar','Guardian of Nalapani','hero','#c68a5c','#1f3a5f','#b91c1c','turban','khukuri','shield','mustache',120,105,90,'Nalapani Last Stand','shockwave','assets/sounds/balbhadra.wav',0.70,0.95,'Yo killa sajilai dhaldaina! (This fort will not fall easily!)','Nalapani ko sapath! (By the oath of Nalapani!)','Himmat nai hatiyar ho. (Courage is the weapon.)'),
(6,'Bhimsen Thapa','The Mukhtiyar','hero','#c68a5c','#111827','#d4af37','turban','sword','cape','mustache',105,108,95,'Dharahara Thunder','lightning','assets/sounds/bhimsen.wav',0.80,0.95,'Rananiti bina yuddha hudaina. (No battle is won without strategy.)','Aba meri chaal hera! (Now watch my move!)','Desh pahile, aru pachhi. (Country first.)'),
(7,'Amar Singh Thapa','Old Tiger of the West','hero','#b97f55','#14532d','#eab308','helmet','khukuri','cape','beard',115,110,88,'Malaun Tiger Charge','wind','assets/sounds/amarsingh.wav',0.65,0.90,'Umer le bagh budho hudaina. (Age does not tame a tiger.)','Jaago, Gorkhali! (Rise, Gorkhalis!)','Anubhav ko jeet bhayo. (Experience wins.)'),
(8,'Bhakti Thapa','Blade of Deuthal','hero','#c68a5c','#7c2d12','#f3f4f6','topi','khukuri','none','beard',100,115,108,'Deuthal Fury','spin','assets/sounds/bhakti.wav',0.85,1.05,'Pachhi hatne bani chhaina. (I do not step back.)','Ayo Gorkhali!','Ladne man kahilyai budho hudaina. (A fighting heart never ages.)'),
(9,'MC Mayor Kaji','Rapper turned Mayor','star','#c99066','#2563eb','#f97316','cap','mic','shades','short',100,102,112,'Sadak Cypher Blast','beam','assets/sounds/kaji.wav',0.90,1.15,'Line ma basa, bhai. Aba mero verse! (Get in line. My verse now!)','Beat drop! Sahar safa garne bela! (Time to clean up the city!)','Kaam bolchha, gaph hoina. (Work talks, not chatter.)'),
(10,'Captain Googly','Leg-Spin Wizard','star','#c68a5c','#1d4ed8','#dc2626','cap','ball','none','short',95,100,122,'Mystery Googly','spin','assets/sounds/googly.wav',1.10,1.10,'Yo ball bujhna gaaro chha! (You will not read this ball!)','Howzat! Googly aayo! (Here comes the googly!)','Wicket khasyo! (That is a wicket!)'),
(11,'Dhamaka Dai','Action Film Hero','star','#c68a5c','#111827','#dc2626','none','none','cape','mustache',105,115,102,'Blockbuster Punch','fire','assets/sounds/dhamaka.wav',0.75,1.05,'Yo film ko hero ma nai ho! (I am the hero of this film!)','Action! (Action!)','Film hit bhayo! (The film is a hit!)'),
(12,'Peak Bahadur','Record-Breaking Climber','star','#b97f55','#dc2626','#facc15','headlamp','iceaxe','backpack','beard',118,102,100,'Death Zone Rush','wind','assets/sounds/peak.wav',0.80,1.05,'Mathi bhetaula! (See you at the top!)','Aakhri chadhai! (The final climb!)','Chuchuro mero bhayo. (The summit is mine.)');
/*!40000 ALTER TABLE `fighters` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `matches`
--

DROP TABLE IF EXISTS `matches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `matches` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `player_name` varchar(30) NOT NULL,
  `fighter1_id` int(11) NOT NULL,
  `fighter2_id` int(11) NOT NULL,
  `winner_id` int(11) NOT NULL,
  `mode` varchar(3) NOT NULL,
  `rounds_p1` int(11) NOT NULL,
  `rounds_p2` int(11) NOT NULL,
  `played_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `matches`
--

LOCK TABLES `matches` WRITE;
/*!40000 ALTER TABLE `matches` DISABLE KEYS */;
/*!40000 ALTER TABLE `matches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rivalries`
--

DROP TABLE IF EXISTS `rivalries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `rivalries` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `fighter_a` int(11) NOT NULL,
  `fighter_b` int(11) NOT NULL,
  `line_a` varchar(160) NOT NULL,
  `line_b` varchar(160) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rivalries`
--

LOCK TABLES `rivalries` WRITE;
/*!40000 ALTER TABLE `rivalries` DISABLE KEYS */;
INSERT INTO `rivalries` VALUES
(1,10,11,'Dai, film jasto sajilo chhaina! (This is not as easy as a film!)','Hero lai googly le rokdaina! (A googly will not stop a hero!)'),
(2,1,3,'Devi, aaja abhyas yuddha matra. (Today, only a practice duel.)','Huncha Prabhu, tara ma haar mandina. (Agreed, but I will not give in.)'),
(3,5,8,'Dai, ek haat khelaun? (Brother, shall we spar?)','Aau Kanchha, sikaidinchhu. (Come, I will teach you.)'),
(4,9,6,'Purano system, naya beat! (Old system, new beat!)','Sahar chalauna beat le matra pugdaina. (A city needs more than a beat.)');
/*!40000 ALTER TABLE `rivalries` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed
