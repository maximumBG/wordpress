-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Oct 16, 2025 at 10:13 AM
-- Server version: 9.1.0
-- PHP Version: 8.3.14

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `medical_center_enhanced`
--

-- --------------------------------------------------------

--
-- Table structure for table `doctors`
--

DROP TABLE IF EXISTS `doctors`;
CREATE TABLE IF NOT EXISTS `doctors` (
  `id_doctor` int NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `specialty` varchar(100) NOT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `room_number` varchar(10) DEFAULT NULL,
  `consultation_fee` decimal(10,2) DEFAULT NULL,
  `is_available` tinyint(1) DEFAULT '1',
  `profile_image` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_doctor`)
) ENGINE=MyISAM AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `doctors`
--

INSERT INTO `doctors` (`id_doctor`, `first_name`, `last_name`, `specialty`, `phone`, `email`, `room_number`, `consultation_fee`, `is_available`, `profile_image`, `created_at`) VALUES
(1, 'Александър', 'Георгиев', 'Кардиология', '0888112233', 'dr.georgiev@medicalcenter.com', '101', 80.00, 1, NULL, '2025-10-12 13:06:42'),
(2, 'Елена', 'Николова', 'Педиатрия', '0888445566', 'dr.nikolova@medicalcenter.com', '205', 60.00, 1, NULL, '2025-10-12 13:06:42'),
(3, 'Петър', 'Стоянов', 'Ортопедия', '0888778899', 'dr.stoyanov@medicalcenter.com', '304', 70.00, 1, NULL, '2025-10-12 13:06:42'),
(4, 'Светла', 'Иванова', 'Дерматология', '0888665544', 'dr.ivanova@medicalcenter.com', '412', 65.00, 1, NULL, '2025-10-12 13:06:42');

-- --------------------------------------------------------

--
-- Table structure for table `examinations`
--

DROP TABLE IF EXISTS `examinations`;
CREATE TABLE IF NOT EXISTS `examinations` (
  `id_examination` int NOT NULL AUTO_INCREMENT,
  `id_patient` int DEFAULT NULL,
  `id_doctor` int DEFAULT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `symptoms` text,
  `diagnosis` text,
  `treatment` text,
  `notes` text,
  `status` enum('scheduled','completed','cancelled') DEFAULT 'scheduled',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_examination`),
  KEY `id_patient` (`id_patient`),
  KEY `id_doctor` (`id_doctor`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `medications`
--

DROP TABLE IF EXISTS `medications`;
CREATE TABLE IF NOT EXISTS `medications` (
  `id_medication` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `manufacturer` varchar(100) DEFAULT NULL,
  `dosage` varchar(50) DEFAULT NULL,
  `description` text,
  `price` decimal(10,2) DEFAULT NULL,
  `stock_quantity` int DEFAULT '0',
  `requires_prescription` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_medication`)
) ENGINE=MyISAM AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `medications`
--

INSERT INTO `medications` (`id_medication`, `name`, `manufacturer`, `dosage`, `description`, `price`, `stock_quantity`, `requires_prescription`, `created_at`) VALUES
(1, 'Аспирин', 'Bayer', '100mg', 'Антиагрегант за предотвратяване на сърдечно-съдови заболявания', 15.50, 100, 1, '2025-10-12 13:06:42'),
(2, 'Парацетамол', 'Sopharma', '500mg', 'Аналгетик и антипиретик за облекчаване на болка и треска', 8.20, 200, 0, '2025-10-12 13:06:42'),
(3, 'Амоксицилин', 'Actavis', '250mg', 'Антибиотик за лечение на бактериални инфекции', 22.30, 50, 1, '2025-10-12 13:06:42'),
(4, 'Вентолин', 'GlaxoSmithKline', '100mcg', 'Бронходилататор за лечение на астма', 45.80, 30, 1, '2025-10-12 13:06:42');

-- --------------------------------------------------------

--
-- Table structure for table `patients`
--

DROP TABLE IF EXISTS `patients`;
CREATE TABLE IF NOT EXISTS `patients` (
  `id_patient` int NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `address` varchar(100) DEFAULT NULL,
  `egn` varchar(10) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `blood_type` enum('A+','A-','B+','B-','AB+','AB-','O+','O-') DEFAULT NULL,
  `allergies` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_patient`),
  UNIQUE KEY `egn` (`egn`)
) ENGINE=MyISAM AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `patients`
--

INSERT INTO `patients` (`id_patient`, `first_name`, `last_name`, `phone`, `address`, `egn`, `email`, `blood_type`, `allergies`, `created_at`) VALUES
(1, 'Иван', 'Петров', '0888123456', 'София, ул. Цар Борис III 15', '8001011234', 'ivan.petrov@email.com', 'A+', 'Пеницилин, ядки', '2025-10-12 13:06:42'),
(2, 'Мария', 'Иванова', '0887654321', 'София, ул. Васил Левски 23', '8502025678', 'maria.ivanova@email.com', 'O-', 'Прах', '2025-10-12 13:06:42'),
(3, 'Георги', 'Димитров', '0888999888', 'Пловдив, ул. Мария Луиза 45', '8703039012', 'georgi.dimitrov@email.com', 'B+', NULL, '2025-10-12 13:06:42');

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
CREATE TABLE IF NOT EXISTS `payments` (
  `id_payment` int NOT NULL AUTO_INCREMENT,
  `id_examination` int DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_method` enum('cash','card','bank_transfer') DEFAULT 'cash',
  `status` enum('pending','completed','failed') DEFAULT 'pending',
  `payment_date` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_payment`),
  KEY `id_examination` (`id_examination`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `prescriptions`
--

DROP TABLE IF EXISTS `prescriptions`;
CREATE TABLE IF NOT EXISTS `prescriptions` (
  `id_prescription` int NOT NULL AUTO_INCREMENT,
  `id_examination` int DEFAULT NULL,
  `id_medication` int DEFAULT NULL,
  `quantity` int NOT NULL,
  `dosage_instructions` text,
  `duration_days` int DEFAULT NULL,
  `status` enum('active','completed','cancelled') DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_prescription`),
  KEY `id_examination` (`id_examination`),
  KEY `id_medication` (`id_medication`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `schedule`
--

DROP TABLE IF EXISTS `schedule`;
CREATE TABLE IF NOT EXISTS `schedule` (
  `id_schedule` int NOT NULL AUTO_INCREMENT,
  `id_doctor` int DEFAULT NULL,
  `day_of_week` enum('monday','tuesday','wednesday','thursday','friday','saturday','sunday') DEFAULT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `is_recurring` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_schedule`),
  KEY `id_doctor` (`id_doctor`)
) ENGINE=MyISAM AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `schedule`
--

INSERT INTO `schedule` (`id_schedule`, `id_doctor`, `day_of_week`, `start_time`, `end_time`, `is_recurring`, `created_at`) VALUES
(1, 1, 'monday', '08:00:00', '16:00:00', 1, '2025-10-12 13:06:42'),
(2, 1, 'wednesday', '08:00:00', '16:00:00', 1, '2025-10-12 13:06:42'),
(3, 1, 'friday', '08:00:00', '16:00:00', 1, '2025-10-12 13:06:42'),
(4, 2, 'tuesday', '09:00:00', '17:00:00', 1, '2025-10-12 13:06:42'),
(5, 2, 'thursday', '09:00:00', '17:00:00', 1, '2025-10-12 13:06:42'),
(6, 3, 'monday', '10:00:00', '18:00:00', 1, '2025-10-12 13:06:42'),
(7, 3, 'wednesday', '10:00:00', '18:00:00', 1, '2025-10-12 13:06:42'),
(8, 4, 'tuesday', '08:00:00', '14:00:00', 1, '2025-10-12 13:06:42'),
(9, 4, 'friday', '08:00:00', '14:00:00', 1, '2025-10-12 13:06:42');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id_user` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `role` enum('admin','doctor','receptionist') DEFAULT 'receptionist',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_user`),
  UNIQUE KEY `username` (`username`)
) ENGINE=MyISAM AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id_user`, `username`, `password`, `email`, `role`, `is_active`, `created_at`) VALUES
(4, 'admin', 'admin123', 'admin@medicalcenter.com', 'admin', 1, '2025-10-12 13:32:09'),
(5, 'dr.georgiev', 'doctor123', 'dr.georgiev@medicalcenter.com', 'doctor', 1, '2025-10-12 13:32:09'),
(6, 'reception', 'reception123', 'reception@medicalcenter.com', 'receptionist', 1, '2025-10-12 13:32:09');
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
